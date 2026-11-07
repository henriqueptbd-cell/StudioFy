import { and, eq, lte, or } from 'drizzle-orm';
import { db, withTenant } from '../../../db/client.js';
import { appointments, tenants } from '../../../db/schema.js';

/**
 * Cancela pendências vencidas, globalmente para o cron ou somente em um tenant
 * quando acionada pela rota administrativa manual.
 */
export async function expirePendingAppointments(tenantId?: string): Promise<number> {
  const now = new Date();
  const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);
  const targetTenants = tenantId
    ? [{ id: tenantId }]
    : await db.select({ id: tenants.id }).from(tenants);
  let totalExpired = 0;

  for (const tenant of targetTenants) {
    const expired = await withTenant(tenant.id, async (tx) => {
      return tx
        .update(appointments)
        .set({ status: 'CANCELADO', updatedAt: now })
        .where(
          and(
            eq(appointments.tenantId, tenant.id),
            eq(appointments.status, 'PENDENTE'),
            or(lte(appointments.expiresAt, now), lte(appointments.startTime, oneHourFromNow)),
          ),
        )
        .returning({ id: appointments.id });
    });

    totalExpired += expired.length;
  }

  return totalExpired;
}
