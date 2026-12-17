import { eq, isNull, or } from 'drizzle-orm';
import { appointments } from '../../db/schema.js';

/**
 * Condição de conflito que espelha o trigger do banco: um agendamento com
 * profissional conflita com a agenda desse profissional e com pedidos sem
 * profissional. Profissionais diferentes podem atender no mesmo horário.
 * Um agendamento sem profissional conflita com qualquer sobreposição.
 */
export function professionalConflictCondition(professionalId: string | null | undefined) {
  if (!professionalId) return undefined;
  return or(
    eq(appointments.professionalId, professionalId),
    isNull(appointments.professionalId),
  );
}
