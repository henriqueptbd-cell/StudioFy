import React from 'react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { AdminAppointment } from '@/types';
import { cn } from '@/utils/cn';
import { zonedDateAndTime } from '@/utils/timezone';

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

interface AppointmentsCalendarProps {
  month: string;
  selectedDate: string | null;
  today: string;
  appointments: AdminAppointment[];
  timeZone: string;
  loading?: boolean;
  hasError?: boolean;
  onSelectDate: (date: string) => void;
  onChangeMonth: (month: string) => void;
  onGoToday: () => void;
}

function shiftMonth(month: string, delta: number): string {
  const [year, monthNumber] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, monthNumber - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);
  const label = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function buildCells(month: string) {
  const [year, monthNumber] = month.split('-').map(Number);
  const firstWeekday = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const gridStart = new Date(Date.UTC(year, monthNumber - 1, 1 - firstWeekday));

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(gridStart.getTime() + index * 86_400_000);
    const iso = date.toISOString().slice(0, 10);
    return {
      iso,
      day: date.getUTCDate(),
      isCurrentMonth: iso.startsWith(`${month}-`),
    };
  });
}

export const AppointmentsCalendar: React.FC<AppointmentsCalendarProps> = ({
  month,
  selectedDate,
  today,
  appointments,
  timeZone,
  loading,
  hasError,
  onSelectDate,
  onChangeMonth,
  onGoToday,
}) => {
  const countsByDate = new Map<string, number>();
  for (const appointment of appointments) {
    const { date } = zonedDateAndTime(appointment.startTime, timeZone);
    countsByDate.set(date, (countsByDate.get(date) ?? 0) + 1);
  }

  const cells = buildCells(month);

  return (
    <section
      key={month}
      className="animate-rise rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm md:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onChangeMonth(shiftMonth(month, -1))}
          aria-label="Mês anterior"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50 active:scale-95"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
          <h2 className="truncate text-base font-semibold text-zinc-900 md:text-lg">
            {monthLabel(month)}
          </h2>
          {loading && <Loader2 className="size-4 shrink-0 animate-spin text-zinc-500" />}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onGoToday}
            className="min-h-11 rounded-xl px-2.5 text-sm font-semibold text-zinc-600 transition hover:bg-zinc-100 active:scale-95"
          >
            Hoje
          </button>
          <button
            type="button"
            onClick={() => onChangeMonth(shiftMonth(month, 1))}
            aria-label="Próximo mês"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50 active:scale-95"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      <div
        className="mt-4 grid grid-cols-7 gap-1"
        role="grid"
        aria-label={`Calendário de ${monthLabel(month)}`}
      >
        {WEEKDAYS.map((weekday) => (
          <span
            key={weekday}
            className="py-1 text-center text-xs font-semibold uppercase text-zinc-500"
            role="columnheader"
          >
            {weekday}
          </span>
        ))}

        {cells.map((cell) => {
          if (!cell.isCurrentMonth) {
            return (
              <span
                key={cell.iso}
                aria-hidden="true"
                className="flex min-h-[52px] items-center justify-center text-sm text-zinc-300"
              >
                {cell.day}
              </span>
            );
          }
          const count = countsByDate.get(cell.iso) ?? 0;
          const isSelected = selectedDate === cell.iso;
          const isToday = today === cell.iso;
          const weekday = new Date(`${cell.iso}T12:00:00.000Z`).toLocaleDateString('pt-BR', {
            weekday: 'long',
            timeZone: 'UTC',
          });

          return (
            <button
              key={cell.iso}
              type="button"
              aria-label={`${weekday}, ${cell.day} de ${monthLabel(month)}: ${count} agendamento${count === 1 ? '' : 's'}`}
              aria-pressed={isSelected}
              onClick={() => onSelectDate(cell.iso)}
              className={cn(
                'flex min-h-[52px] flex-col items-center justify-center rounded-xl text-sm transition active:scale-95',
                isSelected
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'text-zinc-700 hover:bg-zinc-100',
                isToday && !isSelected && 'ring-1 ring-inset ring-zinc-300',
              )}
            >
              <span className="text-sm font-semibold">{cell.day}</span>
              {count > 0 && (
                <span
                  className={cn(
                    'mt-0.5 rounded-full px-1.5 text-xxs font-bold leading-4',
                    isSelected ? 'bg-white/20 text-white' : 'bg-zinc-200 text-zinc-700',
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-center text-sm text-zinc-500">
        {hasError
          ? 'Não foi possível carregar os agendamentos.'
          : !loading && appointments.length === 0
            ? 'Nenhum agendamento neste mês.'
            : 'Toque em um dia para ver os agendamentos.'}
      </p>
    </section>
  );
};
