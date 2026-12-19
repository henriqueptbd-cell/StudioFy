import { and, eq, gte, inArray, lt, sql } from 'drizzle-orm';
import { withTenant } from '../../../../db/client.js';
import { appointments, services, tenants, users } from '../../../../db/schema.js';
import { AppError } from '../../../../shared/errors/AppError.js';
import {
  addDaysToIsoDate,
  isValidIsoDate,
  zonedToUtc,
} from '../../../../shared/utils/timezone.js';

interface IGetReportOverviewRequest {
  tenantId: string;
  actorId: string;
  actorRole: 'ADMIN' | 'PROFESSIONAL';
  from: string;
  to: string;
  professionalId?: string;
}

interface ReportProfessional {
  professionalId: string | null;
  name: string;
  active: boolean | null;
  completedCount: number;
  completedMinutes: number;
  producedValueCents: number;
  averageTicketCents: number;
}

const MAX_REPORT_DAYS = 366;
const MILLISECONDS_PER_DAY = 86_400_000;

function emptyProfessional(
  professionalId: string,
  name: string,
  active: boolean | null,
): ReportProfessional {
  return {
    professionalId,
    name,
    active,
    completedCount: 0,
    completedMinutes: 0,
    producedValueCents: 0,
    averageTicketCents: 0,
  };
}

export class GetReportOverviewUseCase {
  async execute({
    tenantId,
    actorId,
    actorRole,
    from,
    to,
    professionalId,
  }: IGetReportOverviewRequest) {
    if (!isValidIsoDate(from) || !isValidIsoDate(to)) {
      throw new AppError('Período inválido. Use datas no formato YYYY-MM-DD.', 400, 'INVALID_DATE_RANGE');
    }
    if (from > to) {
      throw new AppError('A data inicial deve ser anterior ou igual à data final.', 400, 'INVALID_DATE_RANGE');
    }
    const rangeDays =
      (Date.parse(`${to}T00:00:00.000Z`) - Date.parse(`${from}T00:00:00.000Z`)) /
        MILLISECONDS_PER_DAY +
      1;
    if (rangeDays > MAX_REPORT_DAYS) {
      throw new AppError(
        `O relatório aceita no máximo ${MAX_REPORT_DAYS} dias por consulta.`,
        400,
        'DATE_RANGE_TOO_LARGE',
      );
    }

    if (actorRole === 'PROFESSIONAL' && professionalId && professionalId !== actorId) {
      throw new AppError(
        'Profissionais só podem consultar o próprio relatório.',
        403,
        'FORBIDDEN_PROFESSIONAL_REPORT',
      );
    }
    const effectiveProfessionalId =
      actorRole === 'PROFESSIONAL' ? actorId : professionalId;

    return withTenant(tenantId, async (tx) => {
      const [tenant] = await tx
        .select({ id: tenants.id, timezone: tenants.timezone })
        .from(tenants)
        .where(eq(tenants.id, tenantId));
      if (!tenant) {
        throw new AppError('Estabelecimento não encontrado.', 404, 'TENANT_NOT_FOUND');
      }

      if (effectiveProfessionalId) {
        const [professional] = await tx
          .select({ id: users.id })
          .from(users)
          .where(and(eq(users.id, effectiveProfessionalId), eq(users.tenantId, tenantId)));
        if (!professional) {
          throw new AppError('Profissional não encontrado.', 404, 'PROFESSIONAL_NOT_FOUND');
        }
      }

      const fromUtc = zonedToUtc(from, '00:00', tenant.timezone);
      const toExclusiveUtc = zonedToUtc(addDaysToIsoDate(to, 1), '00:00', tenant.timezone);

      const dateConditions = [
        eq(appointments.tenantId, tenantId),
        gte(appointments.startTime, fromUtc),
        lt(appointments.startTime, toExclusiveUtc),
      ];
      if (effectiveProfessionalId) {
        dateConditions.push(eq(appointments.professionalId, effectiveProfessionalId));
      }
      const dateWhere = and(...dateConditions);
      const workedWhere = and(dateWhere, eq(appointments.status, 'CONCLUIDO'));

      const [statusRow] = await tx
        .select({
          pending: sql<number>`count(*) filter (where ${appointments.status} = 'PENDENTE')::int`,
          confirmed: sql<number>`count(*) filter (where ${appointments.status} = 'CONFIRMADO')::int`,
          completed: sql<number>`count(*) filter (where ${appointments.status} = 'CONCLUIDO')::int`,
          rejected: sql<number>`count(*) filter (where ${appointments.status} = 'RECUSADO')::int`,
          cancelled: sql<number>`count(*) filter (where ${appointments.status} = 'CANCELADO')::int`,
          total: sql<number>`count(*)::int`,
        })
        .from(appointments)
        .where(dateWhere);

      const [workedRow] = await tx
        .select({
          completedCount: sql<number>`count(*)::int`,
          completedMinutes: sql<number>`coalesce(sum(coalesce(${appointments.serviceDurationMinutes}, ${services.durationMinutes}, 0)), 0)::int`,
          producedValueCents: sql<string>`coalesce(round(sum(coalesce(${appointments.servicePrice}, ${services.price}, 0)) * 100), 0)::bigint`,
        })
        .from(appointments)
        .innerJoin(services, eq(services.id, appointments.serviceId))
        .where(workedWhere);

      const professionalAggregates = await tx
        .select({
          professionalId: appointments.professionalId,
          name: users.name,
          active: users.active,
          completedCount: sql<number>`count(*)::int`,
          completedMinutes: sql<number>`coalesce(sum(coalesce(${appointments.serviceDurationMinutes}, ${services.durationMinutes}, 0)), 0)::int`,
          producedValueCents: sql<string>`coalesce(round(sum(coalesce(${appointments.servicePrice}, ${services.price}, 0)) * 100), 0)::bigint`,
        })
        .from(appointments)
        .innerJoin(services, eq(services.id, appointments.serviceId))
        .leftJoin(users, eq(users.id, appointments.professionalId))
        .where(workedWhere)
        .groupBy(appointments.professionalId, users.name, users.active);

      const professionals = await tx
        .select({ id: users.id, name: users.name, active: users.active })
        .from(users)
        .where(
          and(
            eq(users.tenantId, tenantId),
            inArray(users.role, ['ADMIN', 'PROFESSIONAL']),
          ),
        );

      const byProfessionalMap = new Map<string | null, ReportProfessional>();
      for (const row of professionalAggregates) {
        const completedCount = Number(row.completedCount);
        const producedValueCents = Number(row.producedValueCents);
        byProfessionalMap.set(row.professionalId, {
          professionalId: row.professionalId,
          name: row.name ?? 'Sem profissional',
          active: row.active,
          completedCount,
          completedMinutes: Number(row.completedMinutes),
          producedValueCents,
          averageTicketCents:
            completedCount > 0 ? Math.round(producedValueCents / completedCount) : 0,
        });
      }

      for (const professional of professionals) {
        if (effectiveProfessionalId && professional.id !== effectiveProfessionalId) continue;
        if (byProfessionalMap.has(professional.id)) continue;
        if (!professional.active) continue;
        byProfessionalMap.set(
          professional.id,
          emptyProfessional(professional.id, professional.name, professional.active),
        );
      }

      if (
        effectiveProfessionalId &&
        !byProfessionalMap.has(effectiveProfessionalId)
      ) {
        const [professional] = await tx
          .select({ id: users.id, name: users.name, active: users.active })
          .from(users)
          .where(and(eq(users.id, effectiveProfessionalId), eq(users.tenantId, tenantId)));
        if (professional) {
          byProfessionalMap.set(
            professional.id,
            emptyProfessional(professional.id, professional.name, professional.active),
          );
        }
      }

      const byProfessional = [...byProfessionalMap.values()].sort((a, b) => {
        if (a.professionalId === null) return 1;
        if (b.professionalId === null) return -1;
        return (
          b.completedMinutes - a.completedMinutes ||
          a.name.localeCompare(b.name, 'pt-BR')
        );
      });

      const serviceAggregates = await tx
        .select({
          serviceId: appointments.serviceId,
          name: services.name,
          completedCount: sql<number>`count(*)::int`,
          completedMinutes: sql<number>`coalesce(sum(coalesce(${appointments.serviceDurationMinutes}, ${services.durationMinutes}, 0)), 0)::int`,
          producedValueCents: sql<string>`coalesce(round(sum(coalesce(${appointments.servicePrice}, ${services.price}, 0)) * 100), 0)::bigint`,
        })
        .from(appointments)
        .innerJoin(services, eq(services.id, appointments.serviceId))
        .where(workedWhere)
        .groupBy(appointments.serviceId, services.name);

      const byService = serviceAggregates
        .map((row) => ({
          serviceId: row.serviceId,
          name: row.name,
          completedCount: Number(row.completedCount),
          completedMinutes: Number(row.completedMinutes),
          producedValueCents: Number(row.producedValueCents),
        }))
        .sort(
          (a, b) =>
            b.producedValueCents - a.producedValueCents ||
            b.completedCount - a.completedCount ||
            a.name.localeCompare(b.name, 'pt-BR'),
        );

      const localDate = sql<string>`to_char(${appointments.startTime} AT TIME ZONE ${tenant.timezone}, 'YYYY-MM-DD')`;
      const dailyRows = await tx
        .select({
          date: localDate,
          completedCount: sql<number>`count(*)::int`,
          completedMinutes: sql<number>`coalesce(sum(coalesce(${appointments.serviceDurationMinutes}, ${services.durationMinutes}, 0)), 0)::int`,
          producedValueCents: sql<string>`coalesce(round(sum(coalesce(${appointments.servicePrice}, ${services.price}, 0)) * 100), 0)::bigint`,
        })
        .from(appointments)
        .innerJoin(services, eq(services.id, appointments.serviceId))
        .where(workedWhere)
        // GROUP BY por posição: o Drizzle cria parâmetros diferentes para o fuso
        // na projeção e no agrupamento, e o Postgres não os considera iguais.
        .groupBy(sql`1`);

      const daily = dailyRows
        .map((row) => ({
          date: row.date,
          completedCount: Number(row.completedCount),
          completedMinutes: Number(row.completedMinutes),
          producedValueCents: Number(row.producedValueCents),
        }))
        .sort((a, b) => a.date.localeCompare(b.date));

      const completedCount = Number(workedRow?.completedCount ?? 0);
      const completedMinutes = Number(workedRow?.completedMinutes ?? 0);
      const producedValueCents = Number(workedRow?.producedValueCents ?? 0);

      return {
        period: {
          from,
          to,
          timezone: tenant.timezone,
          professionalId: effectiveProfessionalId ?? null,
        },
        totals: {
          completedCount,
          completedMinutes,
          producedValueCents,
          averageTicketCents:
            completedCount > 0 ? Math.round(producedValueCents / completedCount) : 0,
        },
        statusCounts: {
          pending: Number(statusRow?.pending ?? 0),
          confirmed: Number(statusRow?.confirmed ?? 0),
          completed: Number(statusRow?.completed ?? 0),
          rejected: Number(statusRow?.rejected ?? 0),
          cancelled: Number(statusRow?.cancelled ?? 0),
          total: Number(statusRow?.total ?? 0),
        },
        byProfessional,
        byService,
        daily,
      };
    });
  }
}
