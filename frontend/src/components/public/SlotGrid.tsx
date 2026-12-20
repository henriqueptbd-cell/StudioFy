import React from 'react';
import { cn } from '@/utils/cn';

interface SlotGridProps {
  slots: string[];
  selectedTime: string | null;
  onSelect: (time: string) => void;
  loading?: boolean;
  tenantColor?: string | null;
}

export const SlotGrid: React.FC<SlotGridProps> = ({
  slots,
  selectedTime,
  onSelect,
  loading,
  tenantColor,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-2.5" role="status" aria-label="Verificando horários livres">
        <span className="sr-only">Verificando horários livres...</span>
        {Array.from({ length: 6 }, (_, index) => (
          <span
            key={index}
            className="animate-shimmer min-h-12 rounded-xl"
            style={{ animationDelay: `${index * 70}ms` }}
          />
        ))}
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <p className="col-span-3 py-4 text-center text-sm text-zinc-500">
        Nenhum horário disponível para esta data.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {slots.map((time, index) => {
        const isSelected = selectedTime === time;
        return (
          <button
            key={time}
            type="button"
            onClick={() => onSelect(time)}
            className={cn(
              'animate-rise min-h-12 rounded-xl border py-3 text-base font-bold transition active:scale-[0.97]',
              isSelected
                ? 'text-on-primary'
                : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300',
            )}
            style={{
              animationDelay: `${Math.min(index, 5) * 35}ms`,
              ...(isSelected
                ? {
                    backgroundColor: tenantColor || 'var(--primary-color)',
                    borderColor: tenantColor || 'var(--primary-color)',
                  }
                : {}),
            }}
          >
            {time}
          </button>
        );
      })}
    </div>
  );
};
