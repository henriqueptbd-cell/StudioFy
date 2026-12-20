import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Check,
  X,
  CalendarCheck2,
  CalendarDays,
  CalendarPlus,
  Clock,
  List,
  MessageCircle,
  Pencil,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  listAdminAppointments,
  updateAppointment,
  updateAppointmentStatus,
} from '@/services/appointments';
import { extractErrorMessage } from '@/services/api';
import { fetchTeamMembers } from '@/services/team';
import { fetchTenantSettings } from '@/services/tenantSettings';
import { DEFAULT_TZ, endOfZonedDayIso, todayInTimeZone, zonedDateAndTime, zonedToUtcIso } from '@/utils/timezone';
import { capitalize, formatDateBR } from '@/utils/format';
import { AppointmentStatus, AdminAppointment } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { AssistedAppointmentDialog } from '@/components/admin/AssistedAppointmentDialog';
import { EditAppointmentDialog } from '@/components/admin/EditAppointmentDialog';
import { AppointmentsCalendar } from '@/components/admin/AppointmentsCalendar';
import { useAuth } from '@/contexts/AuthContext';

const STATUS_FILTERS: Array<{ value: AppointmentStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'Todos' },
  { value: 'PENDENTE', label: 'Pendentes' },
  { value: 'CONFIRMADO', label: 'Confirmados' },
  { value: 'CONCLUIDO', label: 'Concluídos' },
  { value: 'CANCELADO', label: 'Cancelados' },
];

type AllowedAction = 'CONFIRMADO' | 'RECUSADO' | 'CONCLUIDO' | 'CANCELADO';

const TRANSITIONS: Partial<Record<AppointmentStatus, AllowedAction[]>> = {
  PENDENTE: ['CONFIRMADO', 'RECUSADO', 'CANCELADO'],
  CONFIRMADO: ['CONCLUIDO', 'CANCELADO'],
};

export const AppointmentsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [filter, setFilter] = useState<AppointmentStatus | 'ALL'>('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [professionalId, setProfessionalId] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [calendarMonth, setCalendarMonth] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showAssistedDialog, setShowAssistedDialog] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<AdminAppointment | null>(null);

  const { data: settings } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: fetchTenantSettings,
  });
  const timeZone = settings?.tenant.timezone ?? DEFAULT_TZ;

  const { data: team = [] } = useQuery({
    queryKey: ['admin-team'],
    queryFn: fetchTeamMembers,
    enabled: isAdmin,
  });
  const professionals = team.filter((member) => member.active);

  const today = todayInTimeZone(timeZone);
  const todayMonth = today.slice(0, 7);
  const effectiveCalendarMonth = calendarMonth ?? todayMonth;
  const effectiveSelectedDate =
    selectedDate ?? (effectiveCalendarMonth === todayMonth ? today : null);
  const [calendarYear, calendarMonthNumber] = effectiveCalendarMonth.split('-').map(Number);
  const lastDayOfMonth = new Date(Date.UTC(calendarYear, calendarMonthNumber, 0)).getUTCDate();
  const calendarMonthStart = `${effectiveCalendarMonth}-01`;
  const calendarMonthEnd = `${effectiveCalendarMonth}-${String(lastDayOfMonth).padStart(2, '0')}`;
  const calendarMonthStartIso = zonedToUtcIso(calendarMonthStart, '00:00', timeZone);
  const calendarMonthEndIso = endOfZonedDayIso(calendarMonthEnd, timeZone);

  const queryParams = {
    ...(filter !== 'ALL' ? { status: filter } : {}),
    ...(isAdmin && professionalId ? { professionalId } : {}),
    ...(viewMode === 'calendar'
      ? { startDate: calendarMonthStartIso, endDate: calendarMonthEndIso }
      : {
          ...(startDate ? { startDate: zonedToUtcIso(startDate, '00:00', timeZone) } : {}),
          ...(endDate ? { endDate: endOfZonedDayIso(endDate, timeZone) } : {}),
        }),
  };

  const {
    data: appointments = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['admin-appointments', queryParams],
    queryFn: () => listAdminAppointments(queryParams),
  });

  const hasFilters =
    filter !== 'ALL' ||
    (viewMode === 'list' && (Boolean(startDate) || Boolean(endDate))) ||
    (isAdmin && Boolean(professionalId));

  const clearFilters = () => {
    setFilter('ALL');
    setStartDate('');
    setEndDate('');
    setProfessionalId('');
  };

  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      updateAppointmentStatus(id, status),
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({
        queryKey: ['admin-appointments'],
      });
      toast.success(`Agendamento ${vars.status.toLowerCase()}.`);
    },
    onError: () => toast.error('Não foi possível atualizar o agendamento.'),
  });

  const assignMutation = useMutation({
    mutationFn: ({ id, professionalId }: { id: string; professionalId: string }) =>
      updateAppointment(id, { professionalId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-appointments'] });
      toast.success('Profissional atribuído.');
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const selectedDayAppointments = effectiveSelectedDate
    ? appointments
        .filter(
          (appointment) =>
            zonedDateAndTime(appointment.startTime, timeZone).date === effectiveSelectedDate,
        )
        .sort(
          (first, second) =>
            new Date(first.startTime).getTime() - new Date(second.startTime).getTime(),
        )
    : [];
  const selectedDayLabel = effectiveSelectedDate
    ? `${capitalize(
        new Date(`${effectiveSelectedDate}T12:00:00.000Z`).toLocaleDateString('pt-BR', {
          weekday: 'long',
          timeZone: 'UTC',
        }),
      )}, ${formatDateBR(effectiveSelectedDate)}`
    : null;

  const renderAppointmentCard = (appointment: AdminAppointment, index: number) => (
    <AppointmentCard
      key={appointment.id}
      appointment={appointment}
      index={index}
      timeZone={timeZone}
      actions={TRANSITIONS[appointment.status] ?? []}
      onAction={(status) => mutation.mutate({ id: appointment.id, status })}
      onEdit={
        (appointment.status === 'PENDENTE' || appointment.status === 'CONFIRMADO') &&
        (isAdmin || appointment.professional?.id === user?.id)
          ? () => setEditingAppointment(appointment)
          : undefined
      }
      onAssign={
        (appointment.status === 'PENDENTE' || appointment.status === 'CONFIRMADO') &&
        isAdmin &&
        !appointment.professional &&
        professionals.length > 0
          ? async (assignedProfessionalId) => {
              await assignMutation.mutateAsync({
                id: appointment.id,
                professionalId: assignedProfessionalId,
              });
            }
          : undefined
      }
      professionals={professionals}
      isAssigning={
        assignMutation.isPending && assignMutation.variables?.id === appointment.id
      }
    />
  );

  return (
    <div>
      <header className="animate-rise mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Agenda</p>
          <h1 className="mt-1 text-3xl font-bold leading-tight tracking-tight text-zinc-950">
            Agendamentos
          </h1>
          <p className="mt-2 text-base text-zinc-600">
            {isAdmin
              ? 'Acompanhe as solicitações e gerencie o status de cada horário.'
              : 'Acompanhe e organize os seus agendamentos.'}
          </p>
        </div>
        <Button onClick={() => setShowAssistedDialog(true)} className="w-full sm:w-auto">
          <CalendarPlus className="size-4" />
          Novo agendamento
        </Button>
      </header>

      {showAssistedDialog && <AssistedAppointmentDialog onClose={() => setShowAssistedDialog(false)} />}
      {editingAppointment && (
        <EditAppointmentDialog
          appointment={editingAppointment}
          timeZone={timeZone}
          onClose={() => setEditingAppointment(null)}
        />
      )}

      <div className="animate-rise mb-4 flex w-full rounded-2xl bg-white p-1 shadow-sm ring-1 ring-zinc-200 sm:inline-flex sm:w-auto">
        <button
          type="button"
          aria-pressed={viewMode === 'list'}
          onClick={() => setViewMode('list')}
          className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition active:scale-95 sm:flex-none ${
            viewMode === 'list'
              ? 'bg-zinc-900 text-white'
              : 'text-zinc-600 hover:bg-zinc-100'
          }`}
        >
          <List className="size-4" />
          Lista
        </button>
        <button
          type="button"
          aria-pressed={viewMode === 'calendar'}
          onClick={() => setViewMode('calendar')}
          className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition active:scale-95 sm:flex-none ${
            viewMode === 'calendar'
              ? 'bg-zinc-900 text-white'
              : 'text-zinc-600 hover:bg-zinc-100'
          }`}
        >
          <CalendarDays className="size-4" />
          Calendário
        </button>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 ${
              filter === f.value
                ? 'bg-zinc-900 text-white'
                : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div
        className="animate-rise mb-5 flex flex-wrap items-end gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
        style={{ animationDelay: '80ms' }}
      >
        {viewMode === 'list' && (
          <>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-600">
              De
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-12 rounded-xl border border-zinc-200 px-3 text-base text-zinc-800 outline-none transition-colors focus:border-zinc-500"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-600">
              Até
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-12 rounded-xl border border-zinc-200 px-3 text-base text-zinc-800 outline-none transition-colors focus:border-zinc-500"
              />
            </label>
          </>
        )}
        {isAdmin && (
          <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-600">
            Profissional
            <select
              value={professionalId}
              onChange={(e) => setProfessionalId(e.target.value)}
              className="h-12 min-w-44 rounded-xl border border-zinc-200 bg-white px-3 text-base text-zinc-800 outline-none transition-colors focus:border-zinc-500"
            >
              <option value="">Todos</option>
              {professionals.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {!isAdmin && (
          <p className="text-sm text-zinc-600">
            Você está vendo apenas a sua agenda.
          </p>
        )}
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="min-h-11 rounded-xl px-3 py-2 text-sm font-semibold text-zinc-600 hover:bg-zinc-100"
          >
            Limpar filtros
          </button>
        )}
      </div>

      <div key={viewMode} className="animate-rise">
      {viewMode === 'list' ? (
        isLoading ? (
          <p className="py-10 text-center text-base text-zinc-500">Carregando agendamentos...</p>
        ) : error ? (
          <p className="py-10 text-center text-base text-red-600">Falha ao carregar a agenda.</p>
        ) : appointments.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3">{appointments.map(renderAppointmentCard)}</div>
        )
      ) : (
        <>
          <AppointmentsCalendar
            month={effectiveCalendarMonth}
            selectedDate={effectiveSelectedDate}
            today={today}
            appointments={appointments}
            timeZone={timeZone}
            loading={isLoading}
            hasError={Boolean(error)}
            onSelectDate={setSelectedDate}
            onChangeMonth={(month) => {
              setCalendarMonth(month);
              setSelectedDate(null);
            }}
            onGoToday={() => {
              setCalendarMonth(todayMonth);
              setSelectedDate(today);
            }}
          />
          {error ? (
            <p className="py-6 text-center text-base text-red-600">Falha ao carregar a agenda.</p>
          ) : !isLoading ? (
            <section className="mt-5 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                Dia selecionado
              </p>
              <h2 className="mt-1 text-lg font-semibold text-zinc-900">
                {selectedDayLabel ?? 'Escolha um dia no calendário'}
              </h2>
              {effectiveSelectedDate && (
                <p className="mt-1 text-sm text-zinc-500">
                  {selectedDayAppointments.length} agendamento
                  {selectedDayAppointments.length === 1 ? '' : 's'} neste dia
                </p>
              )}
              {effectiveSelectedDate ? (
                selectedDayAppointments.length === 0 ? (
                  <p className="mt-5 rounded-2xl border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-500">
                    Nenhum agendamento neste dia.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {selectedDayAppointments.map(renderAppointmentCard)}
                  </div>
                )
              ) : (
                <p className="mt-5 rounded-2xl border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-500">
                  Toque em um dia do calendário para ver os agendamentos.
                </p>
              )}
            </section>
          ) : null}
        </>
      )}
      </div>
    </div>
  );
};

const AppointmentCard: React.FC<{
  appointment: AdminAppointment;
  index: number;
  timeZone: string;
  actions: AllowedAction[];
  onAction: (status: AppointmentStatus) => void;
  onEdit?: () => void;
  onAssign?: (professionalId: string) => Promise<void>;
  professionals: Array<{ id: string; name: string }>;
  isAssigning?: boolean;
}> = ({
  appointment,
  index,
  timeZone,
  actions,
  onAction,
  onEdit,
  onAssign,
  professionals,
  isAssigning,
}) => {
  const { date: localDate, time } = zonedDateAndTime(appointment.startTime, timeZone);
  const date = formatDateBR(localDate);
  const weekday = new Date(`${localDate}T12:00:00.000Z`).toLocaleDateString('pt-BR', {
    weekday: 'short',
    timeZone: 'UTC',
  });

  return (
    <div
      className="animate-rise rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-base font-bold text-white">
            {appointment.customer.name.charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="text-base font-semibold text-zinc-900">{appointment.customer.name}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-sm font-semibold text-zinc-700">
                <CalendarDays className="size-4 text-zinc-500" />
                {weekday}, {date}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-base font-bold text-emerald-800">
                <Clock className="size-4" />
                {time}
              </span>
            </div>
          </div>
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl bg-zinc-50 px-3 py-2.5 text-sm">
        <span className="text-base font-semibold text-zinc-800">{appointment.service.name}</span>
        <span className="font-medium text-zinc-600">{appointment.service.durationMinutes} min</span>
        {appointment.professional ? (
          <span className="font-medium text-zinc-600">
            Profissional: {appointment.professional.name}
          </span>
        ) : onAssign ? (
          <AssignProfessionalSelect
            professionals={professionals}
            onAssign={onAssign}
            isAssigning={isAssigning}
          />
        ) : (
          <span className="text-zinc-500">Sem profissional atribuído</span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <a
          href={appointment.whatsappLink}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-emerald-600 hover:underline"
        >
          <MessageCircle className="size-4" /> WhatsApp
        </a>

        <div className="flex flex-wrap items-center gap-2">
          {onEdit && (
            <Button size="sm" variant="outline" onClick={onEdit}>
              <Pencil className="size-3.5" />
              Editar
            </Button>
          )}
          {actions.length === 0 && !onEdit ? (
            <span className="text-sm text-zinc-500">Sem ações disponíveis</span>
          ) : (
            actions.map((action) => (
              <Button
                key={action}
                size="sm"
                variant={action === 'CONFIRMADO' || action === 'CONCLUIDO' ? 'primary' : 'outline'}
                onClick={() => onAction(action)}
                className={
                  action === 'RECUSADO' || action === 'CANCELADO'
                    ? 'text-rose-600 hover:bg-rose-50'
                    : ''
                }
              >
                {action === 'CONFIRMADO' && <Check className="size-3.5" />}
                {action === 'RECUSADO' && <X className="size-3.5" />}
                {action === 'CONCLUIDO' && <Check className="size-3.5" />}
                {action === 'CANCELADO' && <X className="size-3.5" />}
                {capitalizeStatus(action)}
              </Button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const AssignProfessionalSelect: React.FC<{
  professionals: Array<{ id: string; name: string }>;
  onAssign: (professionalId: string) => Promise<void>;
  isAssigning?: boolean;
}> = ({ professionals, onAssign, isAssigning }) => {
  const [value, setValue] = useState('');

  const handleChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextProfessionalId = event.target.value;
    if (!nextProfessionalId) return;
    setValue(nextProfessionalId);
    try {
      await onAssign(nextProfessionalId);
    } catch {
      setValue('');
    }
  };

  return (
    <label className="inline-flex flex-wrap items-center gap-2">
      <span className="text-sm text-zinc-600">Atribuir:</span>
      <select
        value={value}
        onChange={handleChange}
        disabled={isAssigning}
        aria-label="Atribuir profissional ao agendamento"
        className="h-11 max-w-52 rounded-lg border border-zinc-200 bg-white px-2.5 text-base text-zinc-800 outline-none transition-colors focus:border-zinc-500 disabled:opacity-60"
      >
        <option value="" disabled>
          {isAssigning ? 'Salvando...' : 'Escolher profissional'}
        </option>
        {professionals.map((professional) => (
          <option key={professional.id} value={professional.id}>
            {professional.name}
          </option>
        ))}
      </select>
    </label>
  );
};

function capitalizeStatus(status: string): string {
  const map: Record<string, string> = {
    CONFIRMADO: 'Confirmar',
    RECUSADO: 'Recusar',
    CONCLUIDO: 'Concluir',
    CANCELADO: 'Cancelar',
  };
  return map[status] ?? status;
}

const EmptyState: React.FC = () => (
  <div className="mx-auto max-w-sm rounded-3xl border border-dashed border-zinc-300 bg-white p-8 text-center">
    <CalendarCheck2 className="mx-auto size-9 text-zinc-300" />
    <p className="mt-3 text-base font-semibold text-zinc-700">Nenhum agendamento aqui</p>
    <p className="mt-1 text-sm text-zinc-500">
      Ajuste o filtro ou aguarde novas solicitações dos clientes.
    </p>
  </div>
);
