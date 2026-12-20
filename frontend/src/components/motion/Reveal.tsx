import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    /** Índice usado para escalonar a entrada de itens irmãos. */
    delayIndex?: number;
}

/** Revela o conteúdo com fade + subida curta quando ele entra no viewport. */
export const Reveal: React.FC<RevealProps> = ({
    children,
    className,
    delayIndex = 0,
    style,
    ...props
}) => {
    const ref = useRef<HTMLDivElement>(null);
    const [inView, setInView] = useState(false);
    const reduced = useReducedMotion();

    useEffect(() => {
        if (reduced) {
            setInView(true);
            return;
        }

        const element = ref.current;
        if (!element) return;
        if (typeof IntersectionObserver === 'undefined') {
            setInView(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    setInView(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.12 },
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, [reduced]);

    return (
        <div
            ref={ref}
            className={cn('motion-reveal', inView && 'in-view', className)}
            style={
                {
                    '--motion-index': delayIndex,
                    ...style,
                } as React.CSSProperties
            }
            {...props}
        >
            {children}
        </div>
    );
};
