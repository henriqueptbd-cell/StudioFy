import React from 'react';

interface BookingStepsProps {
  steps: string[];
  activeIndex: number;
  tenantColor?: string | null;
}

export const BookingSteps: React.FC<BookingStepsProps> = ({ steps, activeIndex, tenantColor }) => {
  const fill = tenantColor || 'var(--primary-color)';
  return (
    <div className="mb-5">
      <p className="mb-2 text-sm font-medium text-zinc-600 sm:hidden" aria-live="polite">
        Etapa <span className="font-bold text-zinc-900">{activeIndex + 1}</span> de {steps.length}
        {' · '}
        <span className="font-semibold text-zinc-900">{steps[activeIndex]}</span>
      </p>
      <ol className="flex items-center gap-1">
        {steps.map((label, i) => {
          const done = i < activeIndex;
          const isActive = i === activeIndex;
          return (
            <li key={label} className="flex flex-1 items-center gap-1 last:flex-none">
              <span
                className={`flex items-center gap-1.5 text-xs font-semibold transition-colors duration-300 sm:text-sm ${
                  isActive || done ? 'text-primary-accessible' : ''
                }`}
                aria-current={isActive ? 'step' : undefined}
              >
                <span
                  className={`flex size-6 items-center justify-center rounded-full text-xs font-bold transition-colors duration-300 ${
                    isActive ? 'animate-pop' : ''
                  } ${
                    done || isActive ? 'text-on-primary' : 'text-zinc-600'
                  }`}
                  style={{
                    backgroundColor: done || isActive ? fill : '#d4d4d8',
                  }}
                >
                  {done ? '✓' : i + 1}
                </span>
                <span className="hidden whitespace-nowrap sm:inline">{label}</span>
              </span>
              {i < steps.length - 1 && (
                <span
                  className="mx-1 h-px flex-1 transition-colors duration-300"
                  style={{
                    backgroundColor: i < activeIndex ? fill : '#e4e4e7',
                  }}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
};
