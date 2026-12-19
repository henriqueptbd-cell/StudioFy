import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import { eq } from 'drizzle-orm';
import { errorHandler } from '../../shared/middlewares/errorHandler.js';
import { AuthProvider } from '../../shared/providers/AuthProvider.js';
import { db, withTenant } from '../../db/client.js';
import { appointments, customers, services, tenants, users } from '../../db/schema.js';
import { routes } from '../../routes/index.js';

const app = express();
app.use(express.json());
app.use(routes);
app.use(errorHandler);

const PERIOD = { from: '2026-12-15', to: '2026-12-15' };

describe('Suite de Testes de Integração - Relatório por profissional', () => {
  let tenantId = '';
  let adminToken = '';
  let professionalAToken = '';
  let otherTenantToken = '';
  let adminId = '';
  let professionalAId = '';
  let professionalBId = '';
  let professionalCId = '';
  let professionalDId = '';
  let serviceCorteId = '';
  let serviceBarbaId = '';

  beforeAll(async () => {
    const passwordHash = await AuthProvider.hashPassword('senha_relatorio_123');
    const stamp = Date.now();

    const [tenant] = await db
      .insert(tenants)
      .values({
        name: 'Studio Relatório Test',
        slug: `report-test-${stamp}`,
        phone: '11999990000',
        timezone: 'America/Sao_Paulo',
      })
      .returning();
    if (!tenant) throw new Error('Tenant não foi criado');
    tenantId = tenant.id;

    await withTenant(tenantId, async (tx) => {
      const [admin] = await tx
        .insert(users)
        .values({
          tenantId,
          name: 'Admin Relatório',
          email: `admin-${stamp}@report.com`,
          passwordHash,
          role: 'ADMIN',
        })
        .returning();
      const [professionalA] = await tx
        .insert(users)
        .values({
          tenantId,
          name: 'Ana Profissional',
          email: `ana-${stamp}@report.com`,
          passwordHash,
          role: 'PROFESSIONAL',
          active: true,
        })
        .returning();
      const [professionalB] = await tx
        .insert(users)
        .values({
          tenantId,
          name: 'Bruno Profissional',
          email: `bruno-${stamp}@report.com`,
          passwordHash,
          role: 'PROFESSIONAL',
          active: true,
        })
        .returning();
      const [professionalC] = await tx
        .insert(users)
        .values({
          tenantId,
          name: 'Carla Profissional',
          email: `carla-${stamp}@report.com`,
          passwordHash,
          role: 'PROFESSIONAL',
          active: true,
        })
        .returning();
      const [professionalD] = await tx
        .insert(users)
        .values({
          tenantId,
          name: 'Diego Inativo',
          email: `diego-${stamp}@report.com`,
          passwordHash,
          role: 'PROFESSIONAL',
          active: false,
        })
        .returning();
      if (!admin || !professionalA || !professionalB || !professionalC || !professionalD) {
        throw new Error('Usuários do teste não foram criados');
      }

      adminId = admin.id;
      professionalAId = professionalA.id;
      professionalBId = professionalB.id;
      professionalCId = professionalC.id;
      professionalDId = professionalD.id;
      adminToken = AuthProvider.generateToken({ sub: admin.id, tenantId, role: 'ADMIN' });
      professionalAToken = AuthProvider.generateToken({
        sub: professionalA.id,
        tenantId,
        role: 'PROFESSIONAL',
      });

      const [corte] = await tx
        .insert(services)
        .values({
          tenantId,
          name: 'Corte',
          durationMinutes: 30,
          price: '50.00',
          active: true,
        })
        .returning();
      const [barba] = await tx
        .insert(services)
        .values({
          tenantId,
          name: 'Barba',
          durationMinutes: 45,
          price: '70.00',
          active: true,
        })
        .returning();
      const [customer] = await tx
        .insert(customers)
        .values({ tenantId, name: 'Cliente Relatório', phone: '11988887777' })
        .returning();
      if (!corte || !barba || !customer) {
        throw new Error('Dados base do teste não foram criados');
      }
      serviceCorteId = corte.id;
      serviceBarbaId = barba.id;

      const makeAppointment = (
        serviceId: string,
        professionalId: string | null,
        startIso: string,
        durationMinutes: number,
        price: string,
        status: string,
      ) => ({
        tenantId,
        customerId: customer.id,
        serviceId,
        professionalId,
        startTime: new Date(startIso),
        endTime: new Date(new Date(startIso).getTime() + durationMinutes * 60_000),
        status,
        servicePrice: price,
        serviceDurationMinutes: durationMinutes,
        ...(status === 'CONCLUIDO' ? { completedAt: new Date(startIso) } : {}),
      });

      await tx.insert(appointments).values([
        // Ana: dois atendimentos concluídos dentro do período.
        makeAppointment(serviceCorteId, professionalAId, '2026-12-15T14:00:00.000Z', 30, '50.00', 'CONCLUIDO'),
        makeAppointment(serviceBarbaId, professionalAId, '2026-12-15T18:30:00.000Z', 45, '70.00', 'CONCLUIDO'),
        // Ana: confirmado, entra no status mas não em horas/valor.
        makeAppointment(serviceCorteId, professionalAId, '2026-12-15T20:00:00.000Z', 30, '50.00', 'CONFIRMADO'),
        // Bruno: 02:00 UTC do dia 16 = 23:00 do dia 15 em São Paulo.
        makeAppointment(serviceCorteId, professionalBId, '2026-12-16T02:00:00.000Z', 30, '50.00', 'CONCLUIDO'),
        // Sem profissional: conta no total e na linha própria.
        makeAppointment(serviceCorteId, null, '2026-12-15T12:00:00.000Z', 30, '50.00', 'CONCLUIDO'),
        // Carla: concluído fora do período (00:30 do dia 16 local).
        makeAppointment(serviceCorteId, professionalCId, '2026-12-16T03:30:00.000Z', 30, '50.00', 'CONCLUIDO'),
      ]);

      // Muda o catálogo depois dos atendimentos: o relatório deve usar o snapshot.
      await tx
        .update(services)
        .set({ price: '999.00', durationMinutes: 999 })
        .where(eq(services.id, serviceCorteId));
    });

    const [otherTenant] = await db
      .insert(tenants)
      .values({
        name: 'Outro Studio Relatório',
        slug: `report-other-${stamp}`,
        phone: '11999990001',
      })
      .returning();
    if (!otherTenant) throw new Error('Outro tenant não foi criado');

    await withTenant(otherTenant.id, async (tx) => {
      const [otherAdmin] = await tx
        .insert(users)
        .values({
          tenantId: otherTenant.id,
          name: 'Outro Admin',
          email: `admin-other-${stamp}@report.com`,
          passwordHash,
          role: 'ADMIN',
        })
        .returning();
      if (!otherAdmin) throw new Error('Outro admin não foi criado');
      otherTenantToken = AuthProvider.generateToken({
        sub: otherAdmin.id,
        tenantId: otherTenant.id,
        role: 'ADMIN',
      });
    });
  });

  const getReport = (token: string, query: Record<string, string> = PERIOD) =>
    request(app)
      .get('/api/v1/admin/reports/overview')
      .set('Authorization', `Bearer ${token}`)
      .query(query);

  it('ADMIN vê totais, profissionais, serviços e o dia no fuso do tenant', async () => {
    const response = await getReport(adminToken);
    expect(response.status).toBe(200);
    const report = response.body.data;

    expect(report.period).toMatchObject({
      from: '2026-12-15',
      to: '2026-12-15',
      timezone: 'America/Sao_Paulo',
      professionalId: null,
    });
    expect(report.totals).toEqual({
      completedCount: 4,
      completedMinutes: 135,
      producedValueCents: 22000,
      averageTicketCents: 5500,
    });
    expect(report.statusCounts).toEqual({
      pending: 0,
      confirmed: 1,
      completed: 4,
      rejected: 0,
      cancelled: 0,
      total: 5,
    });

    const rows = report.byProfessional as Array<Record<string, unknown>>;
    expect(rows).toHaveLength(5);
    expect(rows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          professionalId: professionalAId,
          name: 'Ana Profissional',
          completedCount: 2,
          completedMinutes: 75,
          producedValueCents: 12000,
          averageTicketCents: 6000,
          active: true,
        }),
        expect.objectContaining({
          professionalId: professionalBId,
          completedCount: 1,
          completedMinutes: 30,
          producedValueCents: 5000,
          active: true,
        }),
        expect.objectContaining({
          professionalId: professionalCId,
          completedCount: 0,
          completedMinutes: 0,
          producedValueCents: 0,
          active: true,
        }),
        expect.objectContaining({
          professionalId: adminId,
          name: 'Admin Relatório',
          completedCount: 0,
          completedMinutes: 0,
          producedValueCents: 0,
          active: true,
        }),
        expect.objectContaining({
          professionalId: null,
          name: 'Sem profissional',
          completedCount: 1,
          completedMinutes: 30,
          producedValueCents: 5000,
          active: null,
        }),
      ]),
    );
    expect(rows.some((row) => row.professionalId === professionalDId)).toBe(false);

    expect(report.byService).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          serviceId: serviceCorteId,
          name: 'Corte',
          completedCount: 3,
          completedMinutes: 90,
          producedValueCents: 15000,
        }),
        expect.objectContaining({
          serviceId: serviceBarbaId,
          name: 'Barba',
          completedCount: 1,
          completedMinutes: 45,
          producedValueCents: 7000,
        }),
      ]),
    );
    expect(report.daily).toEqual([
      {
        date: '2026-12-15',
        completedCount: 4,
        completedMinutes: 135,
        producedValueCents: 22000,
      },
    ]);
  });

  it('ADMIN pode filtrar por um profissional', async () => {
    const response = await getReport(adminToken, { ...PERIOD, professionalId: professionalAId });
    expect(response.status).toBe(200);
    const report = response.body.data;
    expect(report.period.professionalId).toBe(professionalAId);
    expect(report.totals).toMatchObject({
      completedCount: 2,
      completedMinutes: 75,
      producedValueCents: 12000,
    });
    expect(report.byProfessional).toHaveLength(1);
    expect(report.byProfessional[0].professionalId).toBe(professionalAId);
    expect(report.byService).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ serviceId: serviceCorteId, completedCount: 1 }),
        expect.objectContaining({ serviceId: serviceBarbaId, completedCount: 1 }),
      ]),
    );
    expect(report.daily).toHaveLength(1);
  });

  it('ADMIN pode filtrar por outro ADMIN que também atende', async () => {
    const response = await getReport(adminToken, { ...PERIOD, professionalId: adminId });
    expect(response.status).toBe(200);
    expect(response.body.data.period.professionalId).toBe(adminId);
    expect(response.body.data.byProfessional).toHaveLength(1);
    expect(response.body.data.byProfessional[0]).toMatchObject({
      professionalId: adminId,
      name: 'Admin Relatório',
      completedCount: 0,
      active: true,
    });
  });

  it('PROFESSIONAL só vê o próprio relatório e não pode escolher outro profissional', async () => {
    const own = await getReport(professionalAToken);
    expect(own.status).toBe(200);
    expect(own.body.data.totals).toMatchObject({
      completedCount: 2,
      completedMinutes: 75,
      producedValueCents: 12000,
    });
    expect(own.body.data.byProfessional).toHaveLength(1);
    expect(own.body.data.byProfessional[0].professionalId).toBe(professionalAId);

    const forbidden = await getReport(professionalAToken, {
      ...PERIOD,
      professionalId: professionalBId,
    });
    expect(forbidden.status).toBe(403);
    expect(forbidden.body.error.code).toBe('FORBIDDEN_PROFESSIONAL_REPORT');
  });

  it('não mistura dados de outro tenant', async () => {
    const response = await getReport(otherTenantToken);
    expect(response.status).toBe(200);
    expect(response.body.data.totals).toMatchObject({
      completedCount: 0,
      completedMinutes: 0,
      producedValueCents: 0,
    });
    expect(response.body.data.byService).toEqual([]);
    expect(response.body.data.daily).toEqual([]);
  });

  it('valida o período e o profissional', async () => {
    const reversed = await getReport(adminToken, { from: '2026-12-16', to: '2026-12-15' });
    expect(reversed.status).toBe(400);
    expect(reversed.body.error.code).toBe('INVALID_DATE_RANGE');

    const tooLong = await getReport(adminToken, { from: '2025-01-01', to: '2026-12-31' });
    expect(tooLong.status).toBe(400);
    expect(tooLong.body.error.code).toBe('DATE_RANGE_TOO_LARGE');

    const invalidDate = await getReport(adminToken, { from: '2026-02-30', to: '2026-03-01' });
    expect(invalidDate.status).toBe(400);

    const missingProfessional = await getReport(adminToken, {
      ...PERIOD,
      professionalId: '00000000-0000-4000-8000-000000000000',
    });
    expect(missingProfessional.status).toBe(404);
    expect(missingProfessional.body.error.code).toBe('PROFESSIONAL_NOT_FOUND');
  });
});
