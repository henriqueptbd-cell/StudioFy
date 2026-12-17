import React from 'react';
import { Check, ChevronRight, UserRound } from 'lucide-react';
import type { PublicProfessional } from '@/types';
import { cn } from '@/utils/cn';

interface ProfessionalCardProps {
  professional: PublicProfessional;
  selected: boolean;
  onSelect: () => void;
  tenantColor?: string | null;
}

export const ProfessionalCard: React.FC<ProfessionalCardProps> = ({
  professional,
  selected,
  onSelect,
  tenantColor,
}) => {
  const ringColor = tenantColor
    ? ({ '--tw-ring-color': tenantColor } as React.CSSProperties)
    : undefined;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      style={selected ? ringColor : undefined}
      className={cn(
        'flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition duration-150 ease-out active:scale-[0.99]',
        selected
          ? 'border-transparent bg-white shadow-md ring-2'
          : 'border-zinc-200 bg-white/80 hover:border-zinc-300',
      )}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-600">
        <UserRound className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold leading-snug text-zinc-900">
          {professional.name}
        </span>
        <span className="mt-0.5 block text-sm text-zinc-600">
          {selected ? 'Selecionado para o atendimento' : 'Escolher quem vai te atender'}
        </span>
      </span>
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-xl',
          selected ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-500',
        )}
      >
        {selected ? <Check className="size-5" /> : <ChevronRight className="size-5" />}
      </span>
    </button>
  );
};
