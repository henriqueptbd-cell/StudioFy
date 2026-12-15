import React from 'react';
import { Check, Clock3 } from 'lucide-react';
import type { Service } from '@/types';
import { cn } from '@/utils/cn';

interface ServiceCardProps {
    service: Service;
    selected: boolean;
    onSelect: () => void;
    tenantColor?: string | null;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
    service,
    selected,
    onSelect,
    tenantColor,
}) => {
    const ringColor = tenantColor
        ? { '--tw-ring-color': tenantColor } as React.CSSProperties
        : undefined;
    const accentBg = { backgroundColor: tenantColor || 'var(--primary-color, #15803d)' };

    return (
        <button
            type="button"
            onClick={onSelect}
            aria-pressed={selected}
            style={selected ? ringColor : undefined}
            className={cn(
                'w-full rounded-2xl border p-5 text-left transition duration-150 ease-out active:scale-[0.99]',
                selected
                    ? 'border-transparent bg-white shadow-md ring-2'
                    : 'border-zinc-200 bg-white/80 hover:border-zinc-300'
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="text-lg font-bold leading-snug text-zinc-900">
                        {service.name}
                    </h3>
                    {service.description && (
                        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                            {service.description}
                        </p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-zinc-600">
                        <span className="inline-flex items-center gap-1.5">
                            <Clock3 className="size-4" />
                            {service.durationMinutes} min
                        </span>
                        <span className="text-base font-bold text-zinc-900">
                            R${' '}
                            {Number(service.price).toLocaleString('pt-BR', {
                                minimumFractionDigits: 2,
                            })}
                        </span>
                    </div>
                </div>
                <span
                    className={cn(
                        'inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold transition',
                        selected ? 'text-on-primary' : 'bg-zinc-100 text-zinc-600'
                    )}
                    style={selected ? accentBg : undefined}
                >
                    {selected ? (
                        <>
                            <Check className="size-4" /> Selecionado
                        </>
                    ) : (
                        'Escolher'
                    )}
                </span>
            </div>
        </button>
    );
};
