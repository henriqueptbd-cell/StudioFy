import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import { withTenant } from '../../../db/client.js';
import { db } from '../../../db/client.js';
import { scheduleConfigs, services, tenants, users } from '../../../db/schema.js';
import { routes } from '../../../routes/index.js';
import { errorHandler } from '../../../shared/middlewares/errorHandler.js';

const app = express();
app.use(express.json());
app.use(routes);
app.use(errorHandler);

describe('Agendamento público com escolha de profissional', () => {
  let tenantSlug = '';
  let serviceId = '';
  let adminId = '';
  let professional1Id = '';
  let professional2Id = '';
  let inactiveProfessionalId = '';
  let startTimeIso = '';
  let dateStr = '';

  beforeAll(async () => {
    const stamp = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    const [tenant] = await db
      .insert(tenants)
      .values({
        name: 'Studio Escolha de Profissional',
        slug: `escolha-profissional-${stamp}`,
        phone: '11999990000',
      })
      .returning();
    if (!tenant) throw new Error('Tenant do teste não foi criado');
    tenantSlug = tenant.slug;

    await withTenant(tenant.id, async (tx) => {
      const [admin] = await tx
        .insert(users)
        .values({
          tenantId: tenant.id,
          name: 'Admin Público',
          email: `admin-${stamp}@escolha.test`,
          phone: '11999990001',
          passwordHash: 'hash-de-teste',
          role: 'ADMIN',
        })
        .returning();
      const [professional1] = await tx
        .insert(users)
        .values({
          tenantId: tenant.id,
          name: 'Ana Pública',
          email: `ana-${stamp}@escolha.test`,
          phone: '11980000010',
          passwordHash: 'hash-de-teste',
          role: 'PROFESSIONAL',
        })
        .returning();
      const [professional2] = await tx
        .insert(users)
        .values({
          tenantId: tenant.id,
          name: 'Bruno Público',
          email: `bruno-${stamp}@escolha.test`,
          phone: '11980000011',
          passwordHash: 'hash-de-teste',
          role: 'PROFESSIONAL',
        })
        .returning();
      const [inactive] = await tx
        .insert(users)
        .values({
          tenantId: tenant.id,
          name: 'Carla Inativa Pública',
          email: `carla-${stamp}@escolha.test`,
          passwordHash: 'hash-de-teste',
          role: 'PROFESSIONAL',
          active: false,
        })
        .returning();
      const [service] = await tx
        .insert(services)
        .values({
          tenantId: tenant.id,
          name: 'Corte Público',
          durationMinutes: 30,
          price: '50.00',
          active: true,
        })
        .returning();
      if (!admin || !professional1 || !professional2 || !inactive || !service) {
        throw new Error('Fixture do teste não foi criada');
      }
      adminId = admin.id;
      professional1Id = professional1.id;
      professional2Id = professional2.id;
      inactiveProfessionalId = inactive.id;
      serviceId = service.id;

      for (let day = 0; day <= 6; day++) {
        await tx.insert(scheduleConfigs).values({
          tenantId: tenant.id,
          dayOfWeek: day,
          openTime: '08:00',
          closeTime: '18:00',
          isClosed: false,
        });
      }
    });

    const future = new Date();
    future.setUTCDate(future.getUTCDate() + 5);
    future.setUTCHours(14, 0, 0, 0); // 11:00 em São Paulo
    startTimeIso = future.toISOString();
    dateStr = startTimeIso.slice(0, 10);
  });

  const listProfessionals = () =>
    request(app).get(`/api/v1/public/tenants/${tenantSlug}/professionals`);

  const getContact = (professionalId?: string) =>
    request(app)
      .get(`/api/v1/public/tenants/${tenantSlug}/contact`)
      .query(professionalId ? { professionalId } : {});

  const listSlots = (professionalId?: string) =>
    request(app)
      .get(`/api/v1/public/tenants/${tenantSlug}/slots`)
      .query({
        date: dateStr,
        serviceId,
        ...(professionalId ? { professionalId } : {}),
      });

  const createBooking = (name: string, phone: string, professionalId?: string) =>
    request(app)
      .post(`/api/v1/public/tenants/${tenantSlug}/appointments`)
      .send({
        serviceId,
        startTime: startTimeIso,
        customer: { name, phone },
        ...(professionalId ? { professionalId } : {}),
      });

  it('lista apenas profissionais ativos, incluindo ADMIN, sem e-mail ou telefone', async () => {
    const response = await listProfessionals();
    expect(response.status).toBe(200);
    expect(response.body.data.map((item: { id: string }) => item.id)).toEqual(
      expect.arrayContaining([adminId, professional1Id, professional2Id]),
    );
    expect(response.body.data.map((item: { id: string }) => item.id)).not.toContain(
      inactiveProfessionalId,
    );
    for (const item of response.body.data) {
      expect(Object.keys(item).sort()).toEqual(['id', 'name']);
    }
  });

  it('retorna o contato do profissional escolhido e o principal quando não há escolha', async () => {
    const primary = await getContact();
    expect(primary.status).toBe(200);
    expect(primary.body.data).toMatchObject({
      id: adminId,
      name: 'Admin Público',
      phone: '11999990001',
      isPrimary: true,
    });

    const selected = await getContact(professional1Id);
    expect(selected.status).toBe(200);
    expect(selected.body.data).toMatchObject({
      id: professional1Id,
      name: 'Ana Pública',
      phone: '11980000010',
      isPrimary: false,
    });

    const inactive = await getContact(inactiveProfessionalId);
    expect(inactive.status).toBe(404);
    expect(inactive.body.error.code).toBe('PROFESSIONAL_NOT_FOUND');
  });

  it('mostra o horário para os dois profissionais enquanto ninguém está ocupado', async () => {
    const forFirst = await listSlots(professional1Id);
    const forSecond = await listSlots(professional2Id);
    expect(forFirst.status).toBe(200);
    expect(forSecond.status).toBe(200);
    expect(forFirst.body.data.availableSlots).toContain('11:00');
    expect(forSecond.body.data.availableSlots).toContain('11:00');
  });

  it('associa o pedido ao profissional escolhido e bloqueia só a agenda dele', async () => {
    const booking = await createBooking('Cliente da Ana', '11980000001', professional1Id);
    expect(booking.status).toBe(201);
    expect(booking.body.data.professionalId).toBe(professional1Id);

    const forFirst = await listSlots(professional1Id);
    const forSecond = await listSlots(professional2Id);
    const withoutProfessional = await listSlots();
    expect(forFirst.body.data.availableSlots).not.toContain('11:00');
    expect(forSecond.body.data.availableSlots).toContain('11:00');
    expect(withoutProfessional.body.data.availableSlots).not.toContain('11:00');
  });

  it('permite dois profissionais no mesmo horário e bloqueia repetição para o mesmo', async () => {
    const second = await createBooking('Cliente do Bruno', '11980000002', professional2Id);
    expect(second.status).toBe(201);
    expect(second.body.data.professionalId).toBe(professional2Id);

    const repeated = await createBooking('Cliente repetido', '11980000003', professional1Id);
    expect(repeated.status).toBe(409);
    expect(repeated.body.error.code).toBe('SLOT_UNAVAILABLE');
  });

  it('pedido sem profissional continua bloqueando qualquer sobreposição', async () => {
    const unassigned = await createBooking('Cliente sem profissional', '11980000004');
    expect(unassigned.status).toBe(409);
    expect(unassigned.body.error.code).toBe('SLOT_UNAVAILABLE');
  });

  it('rejeita profissional inativo no agendamento público', async () => {
    const response = await createBooking(
      'Cliente da inativa',
      '11980000005',
      inactiveProfessionalId,
    );
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('PROFESSIONAL_NOT_FOUND');
  });
});
