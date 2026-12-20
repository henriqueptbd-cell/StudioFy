import React from 'react';
import { cn } from '@/utils/cn';

/** Fundo decorativo lento para hero/login. Respeita reduced-motion e telas pequenas. */
export const AmbientBackground: React.FC<{ className?: string }> = ({ className }) => (
    <div
        aria-hidden="true"
        className={cn(
            'pointer-events-none absolute inset-0 -z-10 overflow-hidden',
            className,
        )}
    >
        <div
            className="animate-ambient absolute -left-24 -top-16 h-[420px] w-[420px] rounded-full opacity-10 blur-3xl"
            style={{ backgroundColor: 'var(--primary-color)' }}
        />
        <div className="animate-ambient absolute -right-24 top-40 h-[320px] w-[320px] rounded-full bg-zinc-200 opacity-60 blur-3xl [animation-delay:-8s]" />
    </div>
);
