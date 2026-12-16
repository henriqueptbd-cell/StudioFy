import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import { errorHandler } from '../../../shared/middlewares/errorHandler.js';
import { AuthProvider } from '../../../shared/providers/AuthProvider.js';
import { db, withTenant } from '../../../db/client.js';
import { appointments, customers, services, tenants, users } from '../../../db/schema.js';
import { routes } from '../../../routes/index.js';

const app = express();
app.use(express.json());
app.use(routes);
app.use(errorHandler);

describe('Agenda do profissional', () => {
  let tenantId = '';
  let adminToken = '';
  let professional1Token = '';
  let professional2Id = '';
  let professional1AppointmentId = '';
  let professional2AppointmentId = '';

  beforeAll(async () => {
    const stamp = Date.now();
    const [tenant] = await db
      .insert(tenants)
      .values({ name: 'Studio Agenda Teste', slug: `agenda-${stamp}`, phone: '11999990000' })
      .returning();
    if (!tenant) throw new Error('Tenant não foi criado');
    tenantId = tenant.id;

    const passwordHash = await AuthProvider.hashPassword('senha_agenda_123');
    await withTenant(tenantId, async (tx) => {
      const [admin] = await tx
        .insert(users)
        .values({
          tenantId,
          name: 'Admin Agenda',
          email: `admin-${stamp}@agenda.test`,
          passwordHash,
          role: 'ADMIN',
        })
        .returning();
      const [professional1] = await tx
        .insert(users)
        .values({
          tenantId,
          name: 'Profissional Um',
          email: `pro1-${stamp}@agenda.test`,
          passwordHash,
          role: 'PROFESSIONAL',
        })
        .returning();
      const [professional2] = await tx
        .insert(users)
        .values({
          tenantId,
          name: 'Profissional Dois',
          email: `pro2-${stamp}@agenda.test`,
          passwordHash,
          role: 'PROFESSIONAL',
        })
        .returning();
      const [service] = await tx
        .insert(services)
        .values({
          tenantId,
          name: 'Corte Agenda',
          durationMinutes: 30,
          price: '50.00',
          active: true,
        })
        .returning();
      const [customer] = await tx
        .insert(customers)
        .values({ tenantId, name: 'Cliente Agenda', phone: '11988887777' })
        .returning();
      if (!admin || !professional1 || !professional2 || !service || !customer) {
        throw new Error('Fixture da agenda não foi criada');
      }

      adminToken = AuthProvider.generateToken({ sub: admin.id, tenantId, role: 'ADMIN' });
      professional2Id = professional2.id;
      professional1Token = AuthProvider.generateToken({
        sub: professional1.id,
        tenantId,
        role: 'PROFESSIONAL',
      });

      const [appointment1] = await tx
        .insert(appointments)
        .values({
          tenantId,
          customerId: customer.id,
          serviceId: service.id,
          professionalId: professional1.id,
          startTime: new Date('2030-01-10T14:00:00.000Z'),
          endTime: new Date('2030-01-10T14:30:00.000Z'),
          status: 'PENDENTE',
        })
        .returning();
      const [appointment2] = await tx
        .insert(appointments)
        .values({
          tenantId,
          customerId: customer.id,
          serviceId: service.id,
          professionalId: professional2.id,
          startTime: new Date('2030-01-10T15:00:00.000Z'),
          endTime: new Date('2030-01-10T15:30:00.000Z'),
          status: 'PENDENTE',
        })
        .returning();
      if (!appointment1 || !appointment2) throw new Error('Agendamentos do teste não criados');
      professional1AppointmentId = appointment1.id;
      professional2AppointmentId = appointment2.id;
    });
  });

  const listAs = (token: string, query: Record<string, string> = {}) =>
    request(app)
      .get('/api/v1/admin/appointments')
      .set('Authorization', `Bearer ${token}`)
      .query(query);

  it('PROFESSIONAL lista somente os próprios agendamentos', async () => {
    const own = await listAs(professional1Token);
    expect(own.status).toBe(200);
    expect(own.body.data).toHaveLength(1);
    expect(own.body.data[0].id).toBe(professional1AppointmentId);

    const admin = await listAs(adminToken);
    expect(admin.status).toBe(200);
    expect(admin.body.data).toHaveLength(2);
    expect(
      admin.body.data.map((item: { id: string }) => item.id),
    ).toEqual(expect.arrayContaining([professional1AppointmentId, professional2AppointmentId]));
  });

  it('PROFESSIONAL não pode consultar a agenda de outro profissional', async () => {
    const response = await listAs(professional1Token, { professionalId: professional2Id });
    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN_PROFESSIONAL_AGENDA');
  });

  it('PROFESSIONAL só altera status de agendamento atribuído a ele', async () => {
    const other = await request(app)
      .patch(`/api/v1/admin/appointments/${professional2AppointmentId}/status`)
      .set('Authorization', `Bearer ${professional1Token}`)
      .send({ status: 'CONFIRMADO' });
    expect(other.status).toBe(403);
    expect(other.body.error.code).toBe('FORBIDDEN_APPOINTMENT_STATUS');

    const own = await request(app)
      .patch(`/api/v1/admin/appointments/${professional1AppointmentId}/status`)
      .set('Authorization', `Bearer ${professional1Token}`)
      .send({ status: 'CONFIRMADO' });
    expect(own.status).toBe(200);
    expect(own.body.data.id).toBe(professional1AppointmentId);

    const adminCanChange = await request(app)
      .patch(`/api/v1/admin/appointments/${professional2AppointmentId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'CONFIRMADO' });
    expect(adminCanChange.status).toBe(200);
  });
});
