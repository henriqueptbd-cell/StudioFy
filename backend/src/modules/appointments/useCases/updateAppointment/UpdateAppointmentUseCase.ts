import { and, eq, inArray, ne, sql } from 'drizzle-orm';
import { withTenant } from '../../../../db/client.js';
import {
  appointments,
  scheduleConfigs,
  services,
  tenants,
  users,
} from '../../../../db/schema.js';
import { AppError } from '../../../../shared/errors/AppError.js';
import { utcToZoned, zonedToUtc } from '../../../../shared/utils/timezone.js';
import { professionalConflictCondition } from '../../../../shared/utils/appointmentConflict.js';

interface IUpdateAppointmentRequest {
  tenantId: string;
  actorId: string;
  actorRole: 'ADMIN' | 'PROFESSIONAL';
  appointmentId: string;
  serviceId?: string;
  startTimeIso?: string;
  professionalId?: string | null;
}

const SCHEDULE_TIME_PATTERN = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/;
const EDITABLE_STATUSES = ['PENDENTE', 'CONFIRMADO'];

function isAppointmentConflictError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const databaseError = error as Error & { code?: string };
  return (
    databaseError.code === 'P0001' && error.message === 'Horario em conflito com outro agendamento'
  );
}

/** "HH:MM" ou "HH:MM:SS" (Postgres) -> "HH:MM". */
function toHHMM(value: string): string {
  const match = SCHEDULE_TIME_PATTERN.exec(value.trim());
  if (!match) {
    throw new AppError('Formato de horário inválido. Use HH:MM', 400, 'INVALID_TIME_FORMAT');
  }
  const hours = match[1] ?? '00';
  const minutes = match[2] ?? '00';
  return `${hours.padStart(2, '0')}:${minutes}`;
}

export class UpdateAppointmentUseCase {
  async execute({
    tenantId,
    actorId,
    actorRole,
    appointmentId,
    serviceId,
    startTimeIso,
    professionalId,
  }: IUpdateAppointmentRequest) {
    return withTenant(tenantId, async (tx) => {
      const [current] = await tx
        .select()
        .from(appointments)
        .where(and(eq(appointments.id, appointmentId), eq(appointments.tenantId, tenantId)))
        .for('update');
      if (!current) {
        throw new AppError('Agendamento não encontrado', 404, 'APPOINTMENT_NOT_FOUND');
      }
      if (!EDITABLE_STATUSES.includes(current.status)) {
        throw new AppError(
          'Este agendamento não pode mais ser editado',
          400,
          'APPOINTMENT_NOT_EDITABLE',
        );
      }

      let nextProfessionalId = current.professionalId;
      if (actorRole === 'PROFESSIONAL') {
        if (current.professionalId !== actorId) {
          throw new AppError(
            'Profissionais só podem editar agendamentos atribuídos a eles',
            403,
            'FORBIDDEN_APPOINTMENT_EDIT',
          );
        }
        if (professionalId && professionalId !== actorId) {
          throw new AppError(
            'Profissionais só podem agendar para si mesmos',
            403,
            'FORBIDDEN_PROFESSIONAL_ASSIGNMENT',
          );
        }
        nextProfessionalId = actorId;
      } else if (professionalId !== undefined) {
        nextProfessionalId = professionalId;
      }

      if (nextProfessionalId) {
        const [professional] = await tx
          .select({ id: users.id })
          .from(users)
          .where(
            and(
              eq(users.id, nextProfessionalId),
              eq(users.tenantId, tenantId),
              eq(users.active, true),
            ),
          );
        if (!professional) {
          throw new AppError(
            'Profissional não encontrado ou inativo',
            404,
            'PROFESSIONAL_NOT_FOUND',
          );
        }
      }

      const nextServiceId = serviceId ?? current.serviceId;
      const [service] = await tx
        .select({
          id: services.id,
          durationMinutes: services.durationMinutes,
          price: services.price,
          active: services.active,
        })
        .from(services)
        .where(and(eq(services.id, nextServiceId), eq(services.tenantId, tenantId)));
      if (!service || (serviceId !== undefined && !service.active)) {
        throw new AppError('Serviço não encontrado ou inativo', 404, 'SERVICE_NOT_FOUND');
      }
      const serviceChanged = service.id !== current.serviceId;
      const effectiveDuration = serviceChanged
        ? service.durationMinutes
        : (current.serviceDurationMinutes ?? service.durationMinutes);
      const shouldRefreshSnapshot =
        serviceChanged ||
        current.servicePrice === null ||
        current.serviceDurationMinutes === null;

      const [tenant] = await tx
        .select({
          id: tenants.id,
          timezone: tenants.timezone,
          status: tenants.status,
        })
        .from(tenants)
        .where(eq(tenants.id, tenantId))
        .for('share');
      if (!tenant || tenant.status !== 'ACTIVE') {
        throw new AppError('Estabelecimento não encontrado', 404, 'TENANT_NOT_FOUND');
      }

      let nextStartTime = current.startTime;
      if (startTimeIso !== undefined) {
        nextStartTime = new Date(startTimeIso);
        if (isNaN(nextStartTime.getTime())) {
          throw new AppError('Data/Hora de início inválida', 400, 'INVALID_DATE');
        }
      }
      const startTimeChanged = nextStartTime.getTime() !== current.startTime.getTime();
      if (startTimeChanged) {
        const minAllowedTime = new Date(Date.now() + 2 * 60 * 60 * 1000);
        if (nextStartTime < minAllowedTime) {
          throw new AppError(
            'Agendamentos devem ser feitos com no mínimo 2 horas de antecedência',
            400,
            'MIN_ADVANCE_TIME',
          );
        }
      }

      const nextEndTime = new Date(nextStartTime.getTime() + effectiveDuration * 60 * 1000);
      const zonedStart = utcToZoned(nextStartTime, tenant.timezone);
      const [schedule] = await tx
        .select()
        .from(scheduleConfigs)
        .where(
          and(
            eq(scheduleConfigs.tenantId, tenantId),
            eq(scheduleConfigs.dayOfWeek, zonedStart.dayOfWeek),
          ),
        );
      if (!schedule || schedule.isClosed) {
        throw new AppError(
          'Estabelecimento fechado no dia selecionado',
          400,
          'ESTABLISHMENT_CLOSED',
        );
      }
      const scheduleOpen = zonedToUtc(
        zonedStart.isoDate,
        toHHMM(schedule.openTime),
        tenant.timezone,
      );
      const scheduleClose = zonedToUtc(
        zonedStart.isoDate,
        toHHMM(schedule.closeTime),
        tenant.timezone,
      );
      if (nextStartTime < scheduleOpen || nextEndTime > scheduleClose) {
        throw new AppError(
          'O horário selecionado está fora do expediente de funcionamento',
          400,
          'OUT_OF_BUSINESS_HOURS',
        );
      }

      const conflictingAppointments = await tx
        .select({ id: appointments.id })
        .from(appointments)
        .where(
          and(
            eq(appointments.tenantId, tenantId),
            ne(appointments.id, current.id),
            inArray(appointments.status, ['PENDENTE', 'CONFIRMADO']),
            sql`${appointments.startTime} < ${nextEndTime} AND ${appointments.endTime} > ${nextStartTime}`,
            professionalConflictCondition(nextProfessionalId),
          ),
        );
      if (conflictingAppointments.length > 0) {
        throw new AppError(
          'O horário selecionado não está mais disponível',
          409,
          'SLOT_UNAVAILABLE',
        );
      }

      try {
        const [updated] = await tx
          .update(appointments)
          .set({
            serviceId: service.id,
            startTime: nextStartTime,
            endTime: nextEndTime,
            professionalId: nextProfessionalId,
            ...(shouldRefreshSnapshot
              ? {
                  servicePrice: service.price,
                  serviceDurationMinutes: service.durationMinutes,
                }
              : {}),
            updatedAt: new Date(),
          })
          .where(and(eq(appointments.id, current.id), eq(appointments.tenantId, tenantId)))
          .returning();
        if (!updated) {
          throw new AppError('Falha ao atualizar o agendamento', 500, 'APPOINTMENT_UPDATE_FAILED');
        }
        return updated;
      } catch (error) {
        if (isAppointmentConflictError(error)) {
          throw new AppError(
            'O horário selecionado não está mais disponível',
            409,
            'SLOT_UNAVAILABLE',
          );
        }
        throw error;
      }
    });
  }
}
