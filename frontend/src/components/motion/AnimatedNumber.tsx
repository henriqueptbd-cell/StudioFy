import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface AnimatedNumberProps {
    value: number;
    format?: (value: number) => string;
    duration?: number;
    className?: string;
}

const defaultFormat = (value: number) => Math.round(value).toLocaleString('pt-BR');

/** Conta de 0 até o valor (e entre valores) sem atrasar a leitura do dado final. */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
    value,
    format = defaultFormat,
    duration = 700,
    className,
}) => {
    const reduced = useReducedMotion();
    const [display, setDisplay] = useState(() => (reduced ? value : 0));
    const previousRef = useRef(reduced ? value : 0);

    useEffect(() => {
        if (reduced) {
            previousRef.current = value;
            setDisplay(value);
            return;
        }

        const from = previousRef.current;
        if (from === value) {
            setDisplay(value);
            return;
        }

        let frame = 0;
        const start = performance.now();
        const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(from + (value - from) * eased);
            if (progress < 1) {
                frame = requestAnimationFrame(tick);
            } else {
                previousRef.current = value;
            }
        };

        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [duration, reduced, value]);

    return <span className={className}>{format(display)}</span>;
};
