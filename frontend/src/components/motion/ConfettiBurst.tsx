import React, { useMemo } from 'react';
import { cn } from '@/utils/cn';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const COLORS = ['var(--primary-color)', '#f59e0b', '#38bdf8', '#f43f5e', '#a3e635'];

type ConfettiStyle = React.CSSProperties & {
    '--confetti-x': string;
    '--confetti-y': string;
    '--confetti-rotate': string;
    '--confetti-color': string;
};

/** Explosão curta de confete para a confirmação do agendamento. */
export const ConfettiBurst: React.FC<{ count?: number; className?: string }> = ({
    count = 26,
    className,
}) => {
    const reduced = useReducedMotion();
    const pieces = useMemo<ConfettiStyle[]>(
        () =>
            Array.from({ length: count }, (_, index) => ({
                left: `${48 + Math.random() * 4}%`,
                '--confetti-x': `${(Math.random() - 0.5) * 260}px`,
                '--confetti-y': `${Math.random() * 170 + 40}px`,
                '--confetti-rotate': `${(Math.random() - 0.5) * 760}deg`,
                '--confetti-color': COLORS[index % COLORS.length],
                animationDelay: `${Math.random() * 120}ms`,
            })),
        [count],
    );

    if (reduced) return null;

    return (
        <div
            aria-hidden="true"
            className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
        >
            {pieces.map((style, index) => (
                <span key={index} className="confetti-piece" style={style} />
            ))}
        </div>
    );
};
