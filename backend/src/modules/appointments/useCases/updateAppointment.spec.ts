import { beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import {
  appointments,
  customers,
  scheduleConfigs,
  services,
  tenants,
  users,
} from '../../../db/schema.js';
import { db, withTenant } from '../../../db/client.js';
import { routes } from '../../../routes/index.js';
import { errorHandler } from '../../../shared/middlewares/errorHandler.js';
import { AuthProvider } from '../../../shared/providers/AuthProvider.js';

const app = express();
app.use(express.json());
app.use(routes);
app.use(errorHandler);

describe('PATCH /api/v1/admin/appointments/:id — edição de agendamento', () => {
  let tenantId = '';
  let serviceId = '';
  let longServiceId = '';
  let inactiveServiceId = '';
  let adminToken = '';
  let adminId = '';
  let professional1Token = '';
  let professional1Id = '';
  let professional2Id = '';
  let customerId = '';
  let otherTenantServiceId = '';
  let otherTenantProfessionalId = '';
  let otherTenantAppointmentId = '';
  let baseStart = new Date();

  const slot = (dayOffset: number, minuteOffset = 0): Date => {
    const date = new Date(baseStart);
    date.setUTCDate(date.getUTCDate() + dayOffset);
    date.setUTCMinutes(date.getUTCMinutes() + minuteOffset);
    return date;
  };

  const patchAs = (id: string, body: Record<string, unknown>, token: string) =>
    request(app)
      .patch(`/api/v1/admin/appointments/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send(body);

  const insertAppointment = async ({
    dayOffset,
    minuteOffset = 0,
    service = serviceId,
    durationMinutes = 30,
    professionalId = null as string | null,
    status = 'CONFIRMADO' as 'PENDENTE' | 'CONFIRMADO' | 'CANCELADO',
    targetTenantId = tenantId,
    targetCustomerId = customerId,
  }: {
    dayOffset: number;
    minuteOffset?: number;
    service?: string;
    durationMinutes?: number;
    professionalId?: string | null;
    status?: 'PENDENTE' | 'CONFIRMADO' | 'CANCELADO';
    targetTenantId?: string;
    targetCustomerId?: string;
  }) => {
    const startTime = slot(dayOffset, minuteOffset);
    const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);
    const [appointment] = await withTenant(targetTenantId, (tx) =>
      tx
        .insert(appointments)
        .values({
          tenantId: targetTenantId,
          customerId: targetCustomerId,
          serviceId: service,
          professionalId,
          startTime,
          endTime,
          status,
        })
        .returning(),
    );
    if (!appointment) throw new Error('Agendamento de fixture não criado');
    return appointment;
  };

  beforeAll(async () => {
    const stamp = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    const [tenant] = await db
      .insert(tenants)
      .values({ name: 'Studio Edição Teste', slug: `edicao-${stamp}`, phone: '11999990000' })
      .returning();
    if (!tenant) throw new Error('Tenant de teste não foi criado');
    tenantId = tenant.id;

    const [otherTenant] = await db
      .insert(tenants)
      .values({ name: 'Outro Studio Edição', slug: `edicao-outro-${stamp}`, phone: '11999990001' })
      .returning();
    if (!otherTenant) throw new Error('Segundo tenant de teste não foi criado');

    const passwordHash = await AuthProvider.hashPassword('senha_de_teste_segura');
    await withTenant(tenantId, async (tx) => {
      const [admin] = await tx
        .insert(users)
        .values({
          tenantId,
          name: 'Admin Edição',
          email: `admin-${stamp}@edicao.test`,
          passwordHash,
          role: 'ADMIN',
        })
        .returning();
      const [professional1] = await tx
        .insert(users)
        .values({
          tenantId,
          name: 'Profissional Um',
          email: `pro1-${stamp}@edicao.test`,
          passwordHash,
          role: 'PROFESSIONAL',
          active: true,
        })
        .returning();
      const [professional2] = await tx
        .insert(users)
        .values({
          tenantId,
          name: 'Profissional Dois',
          email: `pro2-${stamp}@edicao.test`,
          passwordHash,
          role: 'PROFESSIONAL',
          active: true,
        })
        .returning();
      const [service] = await tx
        .insert(services)
        .values({
          tenantId,
          name: 'Corte Simples',
          durationMinutes: 30,
          price: '50.00',
          active: true,
        })
        .returning();
      const [longService] = await tx
        .insert(services)
        .values({
          tenantId,
          name: 'Corte e Barba',
          durationMinutes: 60,
          price: '90.00',
          active: true,
        })
        .returning();
      const [inactiveService] = await tx
        .insert(services)
        .values({
          tenantId,
          name: 'Serviço Inativo',
          durationMinutes: 30,
          price: '40.00',
          active: false,
        })
        .returning();
      const [customer] = await tx
        .insert(customers)
        .values({ tenantId, name: 'Cliente Edição', phone: '11988887777' })
        .returning();
      if (
        !admin ||
        !professional1 ||
        !professional2 ||
        !service ||
        !longService ||
        !inactiveService ||
        !customer
      ) {
        throw new Error('Fixture do tenant não criada');
      }

      adminToken = AuthProvider.generateToken({ sub: admin.id, tenantId, role: 'ADMIN' });
      adminId = admin.id;
      professional1Id = professional1.id;
      professional2Id = professional2.id;
      professional1Token = AuthProvider.generateToken({
        sub: professional1.id,
        tenantId,
        role: 'PROFESSIONAL',
      });
      serviceId = service.id;
      longServiceId = longService.id;
      inactiveServiceId = inactiveService.id;
      customerId = customer.id;

      for (let day = 0; day <= 6; day++) {
        await tx.insert(scheduleConfigs).values({
          tenantId,
          dayOfWeek: day,
          openTime: '08:00',
          closeTime: '18:00',
          isClosed: false,
        });
      }
    });

    await withTenant(otherTenant.id, async (tx) => {
      const [service] = await tx
        .insert(services)
        .values({
          tenantId: otherTenant.id,
          name: 'Serviço Externo',
          durationMinutes: 30,
          price: '50.00',
          active: true,
        })
        .returning();
      const [professional] = await tx
        .insert(users)
        .values({
          tenantId: otherTenant.id,
          name: 'Profissional Externo',
          email: `pro-outro-${stamp}@edicao.test`,
          passwordHash,
          role: 'PROFESSIONAL',
          active: true,
        })
        .returning();
      const [customer] = await tx
        .insert(customers)
        .values({ tenantId: otherTenant.id, name: 'Cliente Externo', phone: '11977776666' })
        .returning();
      if (!service || !professional || !customer) {
        throw new Error('Fixture do segundo tenant não criada');
      }
      otherTenantServiceId = service.id;
      otherTenantProfessionalId = professional.id;

      const startTime = slot(0, 0);
      const [appointment] = await tx
        .insert(appointments)
        .values({
          tenantId: otherTenant.id,
          customerId: customer.id,
          serviceId: service.id,
          startTime,
          endTime: new Date(startTime.getTime() + 30 * 60 * 1000),
          status: 'CONFIRMADO',
        })
        .returning();
      if (!appointment) throw new Error('Agendamento externo não criado');
      otherTenantAppointmentId = appointment.id;
    });

    baseStart = new Date();
    baseStart.setUTCDate(baseStart.getUTCDate() + 4);
    baseStart.setUTCHours(14, 0, 0, 0);
  });

  it('ADMIN altera serviço e horário, recalculando o término e mantendo o status', async () => {
    const appointment = await insertAppointment({ dayOffset: 0 });
    const newStart = slot(0, 60);
    const response = await patchAs(
      appointment.id,
      { serviceId: longServiceId, startTime: newStart.toISOString() },
      adminToken,
    );
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      data: {
        id: appointment.id,
        serviceId: longServiceId,
        status: 'CONFIRMADO',
      },
    });
    expect(new Date(response.body.data.startTime).toISOString()).toBe(newStart.toISOString());
    expect(new Date(response.body.data.endTime).toISOString()).toBe(
      new Date(newStart.getTime() + 60 * 60 * 1000).toISOString(),
    );
  });

  it('mantém o horário quando apenas o serviço é alterado', async () => {
    const appointment = await insertAppointment({ dayOffset: 1 });
    const response = await patchAs(appointment.id, { serviceId: longServiceId }, adminToken);
    expect(response.status).toBe(200);
    expect(new Date(response.body.data.startTime).toISOString()).toBe(
      appointment.startTime.toISOString(),
    );
    expect(new Date(response.body.data.endTime).toISOString()).toBe(
      new Date(appointment.startTime.getTime() + 60 * 60 * 1000).toISOString(),
    );
  });

  it('rejeita conflito com outro agendamento ativo', async () => {
    const first = await insertAppointment({ dayOffset: 2, minuteOffset: 0 });
    const second = await insertAppointment({ dayOffset: 2, minuteOffset: 60 });
    const response = await patchAs(
      second.id,
      { startTime: first.startTime.toISOString() },
      adminToken,
    );
    expect(first.id).not.toBe(second.id);
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('SLOT_UNAVAILABLE');
  });

  it('rejeita serviço inativo ou de outro tenant e agendamento de outro tenant', async () => {
    const appointment = await insertAppointment({ dayOffset: 3 });
    const inactive = await patchAs(appointment.id, { serviceId: inactiveServiceId }, adminToken);
    const crossTenantService = await patchAs(
      appointment.id,
      { serviceId: otherTenantServiceId },
      adminToken,
    );
    const crossTenantAppointment = await patchAs(
      otherTenantAppointmentId,
      { serviceId: longServiceId },
      adminToken,
    );
    expect(inactive.status).toBe(404);
    expect(inactive.body.error.code).toBe('SERVICE_NOT_FOUND');
    expect(crossTenantService.status).toBe(404);
    expect(crossTenantService.body.error.code).toBe('SERVICE_NOT_FOUND');
    expect(crossTenantAppointment.status).toBe(404);
    expect(crossTenantAppointment.body.error.code).toBe('APPOINTMENT_NOT_FOUND');
  });

  it('rejeita edição de agendamento já encerrado ou cancelado', async () => {
    const appointment = await insertAppointment({ dayOffset: 4, status: 'CANCELADO' });
    const response = await patchAs(appointment.id, { serviceId: longServiceId }, adminToken);
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('APPOINTMENT_NOT_EDITABLE');
  });

  it('PROFESSIONAL edita o próprio, não assume sem profissional e não edita o de outro', async () => {
    const own = await insertAppointment({
      dayOffset: 5,
      minuteOffset: 0,
      professionalId: professional1Id,
    });
    const other = await insertAppointment({
      dayOffset: 5,
      minuteOffset: 60,
      professionalId: professional2Id,
    });
    const unassigned = await insertAppointment({ dayOffset: 5, minuteOffset: 120 });

    const ownEdit = await patchAs(own.id, { serviceId: longServiceId }, professional1Token);
    expect(ownEdit.status).toBe(200);
    expect(ownEdit.body.data.professionalId).toBe(professional1Id);

    const otherEdit = await patchAs(other.id, { serviceId: longServiceId }, professional1Token);
    expect(otherEdit.status).toBe(403);
    expect(otherEdit.body.error.code).toBe('FORBIDDEN_APPOINTMENT_EDIT');

    const assignAnother = await patchAs(
      own.id,
      { professionalId: professional2Id },
      professional1Token,
    );
    expect(assignAnother.status).toBe(403);
    expect(assignAnother.body.error.code).toBe('FORBIDDEN_PROFESSIONAL_ASSIGNMENT');

    const assumed = await patchAs(
      unassigned.id,
      { serviceId: longServiceId },
      professional1Token,
    );
    expect(assumed.status).toBe(403);
    expect(assumed.body.error.code).toBe('FORBIDDEN_APPOINTMENT_EDIT');
  });

  it('ADMIN ativo também pode ser escolhido como profissional', async () => {
    const appointment = await insertAppointment({ dayOffset: 30 });
    const response = await patchAs(appointment.id, { professionalId: adminId }, adminToken);
    expect(response.status).toBe(200);
    expect(response.body.data.professionalId).toBe(adminId);
  });

  it('permite editar um profissional com outro atendimento no mesmo horário e bloqueia o mesmo profissional', async () => {
    const first = await insertAppointment({ dayOffset: 11, professionalId: professional1Id });
    const second = await insertAppointment({ dayOffset: 11, professionalId: professional2Id });

    const editFirst = await patchAs(first.id, { serviceId: longServiceId }, adminToken);
    expect(editFirst.status).toBe(200);

    const assignSecondToFirst = await patchAs(
      second.id,
      { professionalId: professional1Id },
      adminToken,
    );
    expect(assignSecondToFirst.status).toBe(409);
    expect(assignSecondToFirst.body.error.code).toBe('SLOT_UNAVAILABLE');
  });

  it('ADMIN troca, remove e rejeita profissional de outro tenant', async () => {
    const appointment = await insertAppointment({
      dayOffset: 6,
      professionalId: professional1Id,
    });
    const assign = await patchAs(
      appointment.id,
      { professionalId: professional2Id },
      adminToken,
    );
    expect(assign.status).toBe(200);
    expect(assign.body.data.professionalId).toBe(professional2Id);

    const unassign = await patchAs(appointment.id, { professionalId: null }, adminToken);
    expect(unassign.status).toBe(200);
    expect(unassign.body.data.professionalId).toBeNull();

    const crossTenant = await patchAs(
      appointment.id,
      { professionalId: otherTenantProfessionalId },
      adminToken,
    );
    expect(crossTenant.status).toBe(404);
    expect(crossTenant.body.error.code).toBe('PROFESSIONAL_NOT_FOUND');
  });

  it('slots disponíveis excluem o próprio agendamento quando solicitado', async () => {
    const appointment = await insertAppointment({ dayOffset: 7 });
    const localDate = new Date(appointment.startTime).toISOString().slice(0, 10);
    const withoutExclude = await request(app)
      .get('/api/v1/admin/appointments/available-slots')
      .query({ date: localDate, serviceId })
      .set('Authorization', `Bearer ${adminToken}`);
    const withExclude = await request(app)
      .get('/api/v1/admin/appointments/available-slots')
      .query({ date: localDate, serviceId, excludeAppointmentId: appointment.id })
      .set('Authorization', `Bearer ${adminToken}`);
    expect(withoutExclude.status).toBe(200);
    expect(withExclude.status).toBe(200);
    expect(withoutExclude.body.data.availableSlots).not.toContain('11:00');
    expect(withExclude.body.data.availableSlots).toContain('11:00');
  });

  it('valida payload, antecedência e expediente', async () => {
    const appointment = await insertAppointment({ dayOffset: 8 });
    const emptyBody = await patchAs(appointment.id, {}, adminToken);
    const invalidId = await patchAs('nao-e-uuid', { serviceId }, adminToken);
    const tooSoon = await patchAs(
      appointment.id,
      { startTime: new Date(Date.now() + 60 * 60 * 1000).toISOString() },
      adminToken,
    );
    const outsideHoursDate = slot(8, -540);
    const outsideHours = await patchAs(
      appointment.id,
      { startTime: outsideHoursDate.toISOString() },
      adminToken,
    );
    expect(emptyBody.status).toBe(400);
    expect(invalidId.status).toBe(400);
    expect(tooSoon.status).toBe(400);
    expect(tooSoon.body.error.code).toBe('MIN_ADVANCE_TIME');
    expect(outsideHours.status).toBe(400);
    expect(outsideHours.body.error.code).toBe('OUT_OF_BUSINESS_HOURS');
  });

  it('persiste a alteração no banco do tenant', async () => {
    const appointment = await insertAppointment({ dayOffset: 9 });
    const response = await patchAs(appointment.id, { serviceId: longServiceId }, adminToken);
    expect(response.status).toBe(200);
    const [stored] = await withTenant(tenantId, (tx) =>
      tx.select().from(appointments).where(eq(appointments.id, appointment.id)),
    );
    expect(stored?.serviceId).toBe(longServiceId);
  });
});
