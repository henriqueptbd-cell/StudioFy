import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarCheck2, Clock3, Save, UserRound, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { fetchAdminAvailableSlots, updateAppointment } from '@/services/appointments';
import { fetchTeamMembers } from '@/services/team';
import { fetchAdminServices } from '@/services/tenantServices';
import { AdminAppointment, TeamMember, UpdateAppointmentPayload } from '@/types';
import { extractErrorMessage } from '@/services/api';
import { DEFAULT_TZ, todayInTimeZone, zonedDateAndTime, zonedToUtcIso } from '@/utils/timezone';
import { useAnimatedClose } from '@/hooks/useAnimatedClose';

interface EditAppointmentDialogProps {
  appointment: AdminAppointment;
  timeZone?: string;
  onClose: () => void;
}

function isConflictError(error: unknown): boolean {
  const candidate = error as {
    response?: { status?: number; data?: { error?: { code?: string } } };
  };
  return (
    candidate.response?.status === 409 ||
    candidate.response?.data?.error?.code?.toLowerCase().includes('conflict') === true
  );
}

export const EditAppointmentDialog: React.FC<EditAppointmentDialogProps> = ({
  appointment,
  timeZone,
  onClose,
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const queryClient = useQueryClient();
  const timezone = timeZone || DEFAULT_TZ;
  const original = useMemo(
    () => zonedDateAndTime(appointment.startTime, timezone),
    [appointment.startTime, timezone],
  );

  const [serviceId, setServiceId] = useState(appointment.service.id);
  const [date, setDate] = useState(original.date);
  const [selectedSlot, setSelectedSlot] = useState(original.time);
  const [professionalId, setProfessionalId] = useState(appointment.professional?.id ?? '');
  const [saveError, setSaveError] = useState('');
  const dialogRef = useRef<HTMLElement>(null);
  const isSavingRef = useRef(false);
  const { isClosing, requestClose } = useAnimatedClose(onClose);

  const {
    data: serviceResults = [],
    isLoading: servicesLoading,
    error: servicesError,
  } = useQuery({
    queryKey: ['admin-services'],
    queryFn: fetchAdminServices,
  });
  const availableServices = serviceResults.filter(
    (service) => service.active || service.id === appointment.service.id,
  );

  const {
    data: team = [],
    isLoading: teamLoading,
    error: teamError,
  } = useQuery({
    queryKey: ['admin-team'],
    queryFn: fetchTeamMembers,
    enabled: isAdmin,
  });
  const professionals = team.filter((member) => member.active);

  const {
    data: slotsData,
    isLoading: slotsLoading,
    error: slotsError,
  } = useQuery({
    queryKey: ['edit-appointment-slots', appointment.id, date, serviceId, professionalId],
    queryFn: () =>
      fetchAdminAvailableSlots(date, serviceId, appointment.id, professionalId || undefined),
    enabled: Boolean(date && serviceId),
    staleTime: 30_000,
  });

  const slotOptions = useMemo(() => {
    const available = [...(slotsData?.availableSlots ?? [])];
    if (date === original.date && !available.includes(original.time)) {
      available.push(original.time);
    }
    return available.sort();
  }, [slotsData, date, original.date, original.time]);

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSavingRef.current) requestClose();
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus();
    };
  }, [requestClose]);

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateAppointmentPayload) => updateAppointment(appointment.id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-appointments'] });
      toast.success('Agendamento atualizado.');
      requestClose();
    },
    onError: (error: unknown) => {
      if (isConflictError(error)) {
        void queryClient.invalidateQueries({
          queryKey: ['edit-appointment-slots', appointment.id, date, serviceId],
        });
      }
      setSaveError(
        isConflictError(error)
          ? 'Esse horário acabou de ser ocupado. Atualize os horários e escolha outro slot.'
          : extractErrorMessage(error) || 'Não foi possível atualizar o agendamento. Tente novamente.',
      );
    },
  });
  isSavingRef.current = updateMutation.isPending;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaveError('');
    if (!serviceId || !date || !selectedSlot) {
      setSaveError('Selecione um serviço, uma data e um horário disponível.');
      return;
    }
    updateMutation.mutate({
      serviceId,
      startTime: zonedToUtcIso(date, selectedSlot, timezone),
      ...(isAdmin ? { professionalId: professionalId || null } : {}),
    });
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/50 p-0 sm:items-center sm:p-4 ${
        isClosing ? 'animate-overlay-out' : 'animate-overlay-in'
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !updateMutation.isPending) requestClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-appointment-title"
        tabIndex={-1}
        className={`max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl ${
          isClosing ? 'animate-dialog-out' : 'animate-dialog-in'
        }`}
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-zinc-100 bg-white px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Agenda</p>
            <h2 id="edit-appointment-title" className="mt-1 text-2xl font-bold text-zinc-950">
              Editar agendamento
            </h2>
            <p className="mt-1.5 text-base text-zinc-600">
              Altere o serviço, a data ou o horário deste atendimento.
            </p>
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={updateMutation.isPending}
            aria-label="Fechar formulário"
            className="rounded-xl p-2 text-zinc-500 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
          >
            <X className="size-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-zinc-700">
              <UserRound className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-zinc-900">
                {appointment.customer.name}
              </p>
              <p className="text-xs text-zinc-600">{appointment.customer.phone}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-zinc-600">Serviço</span>
              <select
                value={serviceId}
                onChange={(event) => {
                  setServiceId(event.target.value);
                  setSelectedSlot('');
                  setSaveError('');
                }}
                required
                disabled={servicesLoading || availableServices.length === 0}
                className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-3 text-base text-zinc-800 outline-none transition-colors focus:border-zinc-500 disabled:bg-zinc-50"
              >
                <option value="">
                  {servicesLoading ? 'Carregando serviços...' : 'Selecione um serviço'}
                </option>
                {availableServices.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} · {service.durationMinutes} min
                  </option>
                ))}
              </select>
              {servicesError && (
                <span className="mt-1 block text-xs text-rose-600">
                  Não foi possível carregar os serviços.
                </span>
              )}
            </label>
            <Input
              label="Data do atendimento"
              type="date"
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setSelectedSlot('');
                setSaveError('');
              }}
              min={todayInTimeZone(timezone)}
              required
            />
          </div>

          {isAdmin && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-zinc-600">
                Profissional (opcional)
              </span>
              <select
                value={professionalId}
                onChange={(event) => {
                  setProfessionalId(event.target.value);
                  setSelectedSlot('');
                  setSaveError('');
                }}
                disabled={teamLoading || professionals.length === 0}
                className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-3 text-base text-zinc-800 outline-none transition-colors focus:border-zinc-500 disabled:bg-zinc-50"
              >
                <option value="">Sem profissional atribuído</option>
                {professionals.map((member: TeamMember) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
              {teamError && (
                <span className="mt-1 block text-xs text-rose-600">
                  Não foi possível carregar a equipe.
                </span>
              )}
            </label>
          )}

          <section aria-labelledby="edit-available-slots-title">
            <div className="mb-2 flex items-center gap-2">
              <Clock3 className="size-4 text-zinc-500" />
              <h3 id="edit-available-slots-title" className="text-sm font-semibold text-zinc-800">
                Horários disponíveis
              </h3>
            </div>
            {!serviceId || !date ? (
              <p className="rounded-2xl bg-zinc-50 px-4 py-3 text-sm text-zinc-500">
                Escolha um serviço e uma data para consultar os horários.
              </p>
            ) : slotsLoading ? (
              <p className="rounded-2xl bg-zinc-50 px-4 py-3 text-sm text-zinc-500" role="status">
                Carregando horários...
              </p>
            ) : slotsError ? (
              <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
                Não foi possível carregar os horários. Tente novamente.
              </p>
            ) : slotOptions.length === 0 ? (
              <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Não há horários livres nessa data. Escolha outra data.
              </p>
            ) : (
              <div
                className="grid grid-cols-3 gap-2 sm:grid-cols-5"
                role="group"
                aria-label="Selecione um horário"
              >
                {slotOptions.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={selectedSlot === slot}
                    onClick={() => {
                      setSelectedSlot(slot);
                      setSaveError('');
                    }}
                    className={`min-h-12 rounded-xl border px-3 text-base font-semibold transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 ${selectedSlot === slot ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'}`}
                  >
                    {slot}
                    {slot === original.time && date === original.date ? ' •' : ''}
                  </button>
                ))}
              </div>
            )}
            {date === original.date && slotOptions.includes(original.time) && (
              <p className="mt-2 text-sm text-zinc-500">
                O horário marcado com • é o atual deste agendamento.
              </p>
            )}
          </section>

          {saveError && (
            <p
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
              role="alert"
            >
              {saveError}
            </p>
          )}

          <footer className="sticky bottom-0 -mx-5 flex flex-col-reverse gap-2 border-t border-zinc-100 bg-white px-5 py-4 sm:-mx-7 sm:flex-row sm:justify-end sm:px-7">
            <Button
              type="button"
              variant="outline"
              onClick={requestClose}
              disabled={updateMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={
                updateMutation.isPending ||
                !serviceId ||
                !date ||
                !selectedSlot ||
                (isAdmin && teamLoading)
              }
            >
              {updateMutation.isPending ? (
                <CalendarCheck2 className="size-4 animate-pulse" />
              ) : (
                <Save className="size-4" />
              )}
              {updateMutation.isPending ? 'Salvando...' : 'Salvar alterações'}
            </Button>
          </footer>
        </form>
      </section>
    </div>
  );
};
