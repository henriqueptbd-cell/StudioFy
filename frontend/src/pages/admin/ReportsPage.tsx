import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  CalendarRange,
  CircleCheck,
  CircleDollarSign,
  Clock3,
  Loader2,
  ReceiptText,
  Scissors,
  TriangleAlert,
  Users,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { AnimatedNumber } from '@/components/motion/AnimatedNumber';
import { Reveal } from '@/components/motion/Reveal';
import { fetchReportOverview } from '@/services/reports';
import { fetchTeamMembers } from '@/services/team';
import { fetchTenantSettings } from '@/services/tenantSettings';
import { extractErrorMessage } from '@/services/api';
import {
  ReportDailyRow,
  ReportProfessionalRow,
  ReportServiceRow,
} from '@/types';
import {
  addDaysToISODate,
  formatCurrencyCents,
  formatDateBR,
  formatDurationMinutes,
} from '@/utils/format';
import { DEFAULT_TZ, todayInTimeZone } from '@/utils/timezone';

type PeriodPreset = '7d' | '30d' | 'month' | 'custom';

const PRESETS: Array<{ value: Exclude<PeriodPreset, 'custom'>; label: string }> = [
  { value: '7d', label: 'Últimos 7 dias' },
  { value: '30d', label: 'Últimos 30 dias' },
  { value: 'month', label: 'Este mês' },
];

function rangeForPreset(
  preset: Exclude<PeriodPreset, 'custom'>,
  timeZone: string,
): { from: string; to: string } {
  const today = todayInTimeZone(timeZone);
  if (preset === '7d') {
    return { from: addDaysToISODate(today, -6), to: today };
  }
  if (preset === 'month') {
    return { from: `${today.slice(0, 8)}01`, to: today };
  }
  return { from: addDaysToISODate(today, -29), to: today };
}

const formatCountValue = (value: number) => Math.round(value).toLocaleString('pt-BR');
const formatMinutesValue = (value: number) => formatDurationMinutes(Math.round(value));
const formatCurrencyValue = (value: number) => formatCurrencyCents(Math.round(value));

export const ReportsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const {
    data: settings,
    isError: settingsError,
  } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: fetchTenantSettings,
  });
  const timeZone = settings?.tenant.timezone ?? DEFAULT_TZ;
  const settingsReady = settings !== undefined || settingsError;

  const [preset, setPreset] = useState<PeriodPreset>('30d');
  const initialRange = rangeForPreset('30d', DEFAULT_TZ);
  const [from, setFrom] = useState(initialRange.from);
  const [to, setTo] = useState(initialRange.to);
  const [professionalId, setProfessionalId] = useState('');

  useEffect(() => {
    if (preset === 'custom') return;
    const range = rangeForPreset(preset, timeZone);
    setFrom(range.from);
    setTo(range.to);
  }, [preset, timeZone]);

  const { data: team = [] } = useQuery({
    queryKey: ['admin-team'],
    queryFn: fetchTeamMembers,
    enabled: isAdmin,
  });
  const professionals = team.filter(
    (member) => member.role === 'ADMIN' || member.role === 'PROFESSIONAL',
  );

  const rangeIsValid = Boolean(from && to && from <= to);
  const {
    data: report,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['admin-report-overview', from, to, professionalId],
    queryFn: () =>
      fetchReportOverview({
        from,
        to,
        ...(isAdmin && professionalId ? { professionalId } : {}),
      }),
    enabled: settingsReady && rangeIsValid,
  });

  const applyPreset = (next: Exclude<PeriodPreset, 'custom'>) => {
    setPreset(next);
    const range = rangeForPreset(next, timeZone);
    setFrom(range.from);
    setTo(range.to);
  };

  const unassigned = report?.byProfessional.find((row) => row.professionalId === null);

  return (
    <div>
      <header className="animate-rise mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Gestão
        </p>
        <h1 className="mt-1 text-3xl font-bold leading-tight tracking-tight text-zinc-950">
          Relatórios
        </h1>
        <p className="mt-2 text-base text-zinc-600">
          Veja quanto cada profissional atendeu, em horas e valor produzido, no período
          escolhido.
        </p>
      </header>

      <section
        className="animate-rise mb-5 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
        style={{ animationDelay: '70ms' }}
      >
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={preset === option.value}
              onClick={() => applyPreset(option.value)}
              className={`inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 ${
                preset === option.value
                  ? 'bg-zinc-900 text-white'
                  : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-600">
            De
            <input
              type="date"
              value={from}
              onChange={(event) => {
                setPreset('custom');
                setFrom(event.target.value);
              }}
              className="h-12 rounded-xl border border-zinc-200 px-3 text-base text-zinc-800 outline-none transition-colors focus:border-zinc-500"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-600">
            Até
            <input
              type="date"
              value={to}
              onChange={(event) => {
                setPreset('custom');
                setTo(event.target.value);
              }}
              className="h-12 rounded-xl border border-zinc-200 px-3 text-base text-zinc-800 outline-none transition-colors focus:border-zinc-500"
            />
          </label>
          {isAdmin && (
            <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-600">
              Profissional
              <select
                value={professionalId}
                onChange={(event) => setProfessionalId(event.target.value)}
                className="h-12 min-w-48 rounded-xl border border-zinc-200 bg-white px-3 text-base text-zinc-800 outline-none transition-colors focus:border-zinc-500"
              >
                <option value="">Todos os profissionais</option>
                {professionals.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                    {member.active ? '' : ' (inativo)'}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-sm text-zinc-500">
          <CalendarRange className="size-4 shrink-0" />
          {rangeIsValid
            ? `Período: ${formatDateBR(from)} a ${formatDateBR(to)}`
            : 'Selecione uma data inicial anterior ou igual à final.'}
          {isFetching && (
            <span className="ml-1 inline-flex items-center gap-1 text-zinc-500">
              <Loader2 className="size-3.5 animate-spin" /> Atualizando...
            </span>
          )}
        </p>
        {!rangeIsValid && (
          <p className="mt-2 text-sm font-medium text-rose-600" role="alert">
            A data inicial precisa ser anterior ou igual à data final.
          </p>
        )}
      </section>

      {!settingsReady || (isLoading && rangeIsValid) ? (
        <ReportSkeleton />
      ) : isError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-center">
          <p className="text-base font-semibold text-rose-700">
            Não foi possível carregar o relatório.
          </p>
          <p className="mt-1 text-sm text-rose-600">{extractErrorMessage(error)}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-95"
          >
            Tentar novamente
          </button>
        </div>
      ) : report && rangeIsValid ? (
        <>
          <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <MetricCard
              icon={<CircleCheck className="size-5" />}
              label="Atendimentos concluídos"
              value={
                <AnimatedNumber
                  value={report.totals.completedCount}
                  format={formatCountValue}
                />
              }
              hint="status concluído"
              index={0}
            />
            <MetricCard
              icon={<Clock3 className="size-5" />}
              label="Horas trabalhadas"
              value={
                <AnimatedNumber
                  value={report.totals.completedMinutes}
                  format={formatMinutesValue}
                />
              }
              hint="duração dos serviços"
              index={1}
            />
            <MetricCard
              icon={<CircleDollarSign className="size-5" />}
              label="Valor produzido"
              value={
                <AnimatedNumber
                  value={report.totals.producedValueCents}
                  format={formatCurrencyValue}
                />
              }
              hint="soma dos preços"
              index={2}
            />
            <MetricCard
              icon={<ReceiptText className="size-5" />}
              label="Ticket médio"
              value={
                <AnimatedNumber
                  value={report.totals.averageTicketCents}
                  format={formatCurrencyValue}
                />
              }
              hint="por atendimento"
              index={3}
            />
          </div>

          <p className="animate-rise mb-5 flex items-start gap-2 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm leading-relaxed text-zinc-600">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-500" />
            <span>
              Só atendimentos com status <strong>CONCLUIDO</strong> entram nas horas e no
              valor. O &quot;valor produzido&quot; é a soma dos preços dos serviços
              concluídos, não o valor efetivamente recebido.
            </span>
          </p>

          {report.totals.completedCount === 0 && (
            <p className="mb-5 rounded-2xl border border-dashed border-zinc-300 bg-white px-4 py-5 text-center text-sm text-zinc-500">
              Nenhum atendimento concluído neste período.
            </p>
          )}

          <Reveal>
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-zinc-900">Por profissional</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Trabalho concluído no período escolhido.
                </p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
                <Users className="size-5" />
              </span>
            </div>

            {unassigned && unassigned.completedCount > 0 && (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                <span>
                  {unassigned.completedCount} atendimento
                  {unassigned.completedCount === 1 ? '' : 's'} concluído
                  {unassigned.completedCount === 1 ? '' : 's'} sem profissional. Eles
                  aparecem no total e na linha &quot;Sem profissional&quot;.
                </span>
              </p>
            )}

            {report.byProfessional.length === 0 ? (
              <p className="mt-5 rounded-2xl border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-500">
                Nenhum profissional ativo cadastrado.
              </p>
            ) : (
              <div className="mt-5 space-y-5">
                {report.byProfessional.map((row) => (
                  <ProfessionalRow
                    key={row.professionalId ?? 'unassigned'}
                    row={row}
                    maxMinutes={Math.max(
                      ...report.byProfessional.map((item) => item.completedMinutes),
                      1,
                    )}
                  />
                ))}
              </div>
            )}
          </section>
          </Reveal>

          {report.daily.length > 0 && (
            <Reveal>
            <section className="mt-5 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900">Evolução por dia</h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    Altura = valor produzido; número acima = atendimentos concluídos.
                  </p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
                  <CalendarRange className="size-5" />
                </span>
              </div>
              <DailyChart rows={report.daily} />
            </section>
            </Reveal>
          )}

          <Reveal>
          <section className="mt-5 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-zinc-900">Por serviço</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Quais serviços mais geraram trabalho no período.
                </p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
                <Scissors className="size-5" />
              </span>
            </div>

            {report.byService.length === 0 ? (
              <p className="mt-5 rounded-2xl border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-500">
                Nenhum atendimento concluído no período.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-zinc-100">
                {report.byService.map((row) => (
                  <ServiceRow key={row.serviceId} row={row} />
                ))}
              </div>
            )}
          </section>
          </Reveal>

          <Reveal>
          <section className="mt-5 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-zinc-900">Status no período</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <StatusCountChip label="Pendentes" count={report.statusCounts.pending} tone="amber" />
              <StatusCountChip
                label="Confirmados"
                count={report.statusCounts.confirmed}
                tone="emerald"
              />
              <StatusCountChip label="Concluídos" count={report.statusCounts.completed} tone="sky" />
              <StatusCountChip label="Cancelados" count={report.statusCounts.cancelled} tone="zinc" />
              <StatusCountChip label="Recusados" count={report.statusCounts.rejected} tone="rose" />
            </div>
            <p className="mt-3 text-sm text-zinc-500">
              Total de agendamentos no período: {report.statusCounts.total.toLocaleString('pt-BR')}
            </p>
          </section>
          </Reveal>
        </>
      ) : null}
    </div>
  );
};

const MetricCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  hint: string;
  index: number;
}> = ({ icon, label, value, hint, index }) => (
  <div
    className="animate-rise rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm md:p-5"
    style={{ animationDelay: `${Math.min(index, 5) * 55}ms` }}
  >
    <span className="flex size-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
      {icon}
    </span>
    <p className="mt-3 text-sm font-medium text-zinc-600">{label}</p>
    <p className="mt-1 text-2xl font-bold leading-tight tracking-tight text-zinc-900 md:text-3xl">
      {value}
    </p>
    <p className="mt-1 text-sm text-zinc-500">{hint}</p>
  </div>
);

const ProfessionalRow: React.FC<{
  row: ReportProfessionalRow;
  maxMinutes: number;
}> = ({ row, maxMinutes }) => {
  const width = row.completedMinutes > 0 ? Math.max(4, (row.completedMinutes / maxMinutes) * 100) : 0;
  const isUnassigned = row.professionalId === null;
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-base font-semibold text-zinc-900">
            {row.name}
            {row.active === false && !isUnassigned && (
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                inativo
              </span>
            )}
          </p>
          <p className="mt-0.5 text-sm text-zinc-500">
            {row.completedCount} atendimento{row.completedCount === 1 ? '' : 's'} ·{' '}
            {formatDurationMinutes(row.completedMinutes)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-base font-semibold text-zinc-900">
            {formatCurrencyCents(row.producedValueCents)}
          </p>
          <p className="text-xs text-zinc-500">
            ticket {formatCurrencyCents(row.averageTicketCents)}
          </p>
        </div>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100"
        aria-hidden="true"
        title={`${formatDurationMinutes(row.completedMinutes)} trabalhadas`}
      >
        <div
          className={`animate-bar-x h-full origin-left rounded-full transition-all duration-500 ${
            isUnassigned ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
};

const ServiceRow: React.FC<{ row: ReportServiceRow }> = ({ row }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3">
    <div className="min-w-0">
      <p className="text-base font-medium text-zinc-900">{row.name}</p>
      <p className="text-sm text-zinc-500">
        {row.completedCount} atendimento{row.completedCount === 1 ? '' : 's'} ·{' '}
        {formatDurationMinutes(row.completedMinutes)}
      </p>
    </div>
    <p className="text-base font-semibold text-zinc-900">
      {formatCurrencyCents(row.producedValueCents)}
    </p>
  </div>
);

const DailyChart: React.FC<{ rows: ReportDailyRow[] }> = ({ rows }) => {
  const maxValue = Math.max(...rows.map((row) => row.producedValueCents), 1);
  return (
    <div className="mt-5 overflow-x-auto pb-1">
      <div className="flex min-w-max items-end gap-2">
        {rows.map((row, index) => {
          const [year, month, day] = row.date.split('-');
          const height =
            row.producedValueCents > 0
              ? Math.max(8, Math.round((row.producedValueCents / maxValue) * 120))
              : 0;
          const label = `${day}/${month}/${year}: ${formatCurrencyCents(row.producedValueCents)} · ${row.completedCount} atendimento${row.completedCount === 1 ? '' : 's'} · ${formatDurationMinutes(row.completedMinutes)}`;
          return (
            <div key={row.date} className="flex w-12 flex-col items-center gap-1.5">
              <span className="text-xs font-semibold tabular-nums text-zinc-600">
                {row.completedCount}
              </span>
              <div className="flex h-32 items-end">
                <div
                  role="img"
                  aria-label={label}
                  title={label}
                  className="animate-bar-y w-8 rounded-t-lg bg-emerald-500"
                  style={{
                    height: `${height}px`,
                    animationDelay: `${Math.min(index, 12) * 40}ms`,
                  }}
                />
              </div>
              <span className="text-xs text-zinc-500">
                {day}/{month}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const StatusCountChip: React.FC<{
  label: string;
  count: number;
  tone: 'amber' | 'emerald' | 'sky' | 'zinc' | 'rose';
}> = ({ label, count, tone }) => {
  const toneClass: Record<'amber' | 'emerald' | 'sky' | 'zinc' | 'rose', string> = {
    amber: 'bg-amber-50 text-amber-700 ring-amber-200',
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    sky: 'bg-sky-50 text-sky-700 ring-sky-200',
    zinc: 'bg-zinc-100 text-zinc-600 ring-zinc-200',
    rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ring-inset ${toneClass[tone]}`}
    >
      {label}
      <span className="tabular-nums">{count.toLocaleString('pt-BR')}</span>
    </span>
  );
};

const ReportSkeleton: React.FC = () => (
  <div aria-label="Carregando relatório" role="status" className="space-y-5">
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="animate-shimmer h-10 w-10 rounded-xl" />
          <div className="animate-shimmer mt-3 h-4 w-28 rounded" />
          <div className="animate-shimmer mt-2 h-8 w-20 rounded" />
          <div className="animate-shimmer mt-2 h-4 w-24 rounded" />
        </div>
      ))}
    </div>
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="animate-shimmer h-5 w-40 rounded" />
      <div className="mt-5 space-y-5">
        {[0, 1, 2].map((item) => (
          <div key={item}>
            <div className="animate-shimmer h-4 w-32 rounded" />
            <div className="animate-shimmer mt-2 h-4 w-44 rounded" />
            <div className="animate-shimmer mt-2 h-2 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  </div>
);
