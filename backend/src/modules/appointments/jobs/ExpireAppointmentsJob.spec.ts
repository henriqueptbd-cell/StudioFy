import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import express from 'express';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { db, withTenant } from '../../../db/client.js';
import { appointments, customers, services, tenants, users } from '../../../db/schema.js';
import { routes } from '../../../routes/index.js';
import { createCronRoutes, EXPIRE_APPOINTMENTS_CRON_PATH } from '../../../routes/cron.routes.js';
import { errorHandler } from '../../../shared/middlewares/errorHandler.js';
import { AuthProvider } from '../../../shared/providers/AuthProvider.js';
import { expirePendingAppointments } from './ExpireAppointmentsJob.js';

type AppointmentFixture = {
  tenantId: string;
  appointmentId: string;
  adminToken: string;
};

const adminApp = express();
adminApp.use(express.json());
adminApp.use(routes);
adminApp.use(errorHandler);

const cronSecret = 'integration-cron-secret-that-is-at-least-32-characters';
const cronApp = express();
cronApp.use(
  createCronRoutes({
    cronSecret,
    expireJob: expirePendingAppointments,
  }),
);
cronApp.use(errorHandler);

const createdTenantIds: string[] = [];

function assertLocalTestDatabase(): void {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('Defina DATABASE_URL para um PostgreSQL local de teste.');
  }

  const parsed = new URL(databaseUrl);
  const databaseName = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''));
  const localHosts = new Set(['127.0.0.1', 'localhost', '[::1]', '::1']);
  if (!localHosts.has(parsed.hostname) || !/(?:_test|_e2e)$/i.test(databaseName)) {
    throw new Error(
      'Teste de expiração bloqueado: use somente PostgreSQL local com database _test ou _e2e.',
    );
  }
}

async function createExpiredAppointmentFixture(
  expireByStartTime = false,
): Promise<AppointmentFixture> {
  const suffix = randomUUID().replaceAll('-', '').slice(0, 12);
  const [tenant] = await db
    .insert(tenants)
    .values({
      name: 'Salão Expiração Teste',
      slug: `expiracao-${suffix}`,
      phone: '11912345678',
    })
    .returning({ id: tenants.id });
  if (!tenant) throw new Error('Tenant de expiração não foi criado.');
  createdTenantIds.push(tenant.id);

  const appointment = await withTenant(tenant.id, async (tx) => {
    const [admin] = await tx
      .insert(users)
      .values({
        tenantId: tenant.id,
        name: 'Admin Expiração',
        email: `admin-${suffix}@expiracao.test`,
        passwordHash: 'unused-in-expiration-fixture',
        role: 'ADMIN',
      })
      .returning({ id: users.id });
    const [service] = await tx
      .insert(services)
      .values({
        tenantId: tenant.id,
        name: 'Serviço Expiração',
        durationMinutes: 30,
        price: '25.00',
      })
      .returning({ id: services.id });
    const [customer] = await tx
      .insert(customers)
      .values({
        tenantId: tenant.id,
        name: 'Cliente Expiração',
        phone: '11912345678',
      })
      .returning({ id: customers.id });

    if (!admin || !service || !customer) {
      throw new Error('Registros auxiliares da fixture de expiração não foram criados.');
    }

    const now = new Date();
    const startTime = new Date(now.getTime() + (expireByStartTime ? 30 : 300) * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 30 * 60 * 1000);
    const [insertedAppointment] = await tx
      .insert(appointments)
      .values({
        tenantId: tenant.id,
        customerId: customer.id,
        serviceId: service.id,
        startTime,
        endTime,
        status: 'PENDENTE',
        expiresAt: expireByStartTime
          ? new Date(now.getTime() + 12 * 60 * 60 * 1000)
          : new Date(now.getTime() - 60 * 1000),
      })
      .returning({ id: appointments.id });

    if (!insertedAppointment) throw new Error('Agendamento pendente não foi criado.');
    return { adminId: admin.id, appointmentId: insertedAppointment.id };
  });

  return {
    tenantId: tenant.id,
    appointmentId: appointment.appointmentId,
    adminToken: AuthProvider.generateToken({
      sub: appointment.adminId,
      tenantId: tenant.id,
      role: 'ADMIN',
    }),
  };
}

afterEach(async () => {
  while (createdTenantIds.length > 0) {
    const tenantId = createdTenantIds.pop();
    if (tenantId) await db.delete(tenants).where(eq(tenants.id, tenantId));
  }
});

describe('expiração automática de solicitações pendentes', () => {
  it('limita a execução manual ao tenant autenticado e deixa a varredura global para o cron protegido', async () => {
    assertLocalTestDatabase();
    const salonA = await createExpiredAppointmentFixture();
    const salonB = await createExpiredAppointmentFixture(true);

    const manualRun = await request(adminApp)
      .post('/api/v1/admin/appointments/expire')
      .set('Authorization', `Bearer ${salonA.adminToken}`);

    expect(manualRun.status).toBe(200);
    expect(manualRun.body.data.expiredCount).toBe(1);

    const [appointmentAAfterManual] = await withTenant(salonA.tenantId, (tx) =>
      tx
        .select({ status: appointments.status })
        .from(appointments)
        .where(eq(appointments.id, salonA.appointmentId)),
    );
    const [appointmentBAfterManual] = await withTenant(salonB.tenantId, (tx) =>
      tx
        .select({ status: appointments.status })
        .from(appointments)
        .where(eq(appointments.id, salonB.appointmentId)),
    );
    expect(appointmentAAfterManual?.status).toBe('CANCELADO');
    expect(appointmentBAfterManual?.status).toBe('PENDENTE');

    const globalRun = await request(cronApp)
      .post(EXPIRE_APPOINTMENTS_CRON_PATH)
      .set('Authorization', `Bearer ${cronSecret}`);

    expect(globalRun.status).toBe(200);
    expect(globalRun.body.success).toBe(true);

    const [appointmentBAfterCron] = await withTenant(salonB.tenantId, (tx) =>
      tx
        .select({ status: appointments.status })
        .from(appointments)
        .where(eq(appointments.id, salonB.appointmentId)),
    );
    expect(appointmentBAfterCron?.status).toBe('CANCELADO');
  });
});
