import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function getInitialReduced(): boolean {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(QUERY).matches;
}

/** Acompanha a preferência do usuário por menos movimento, inclusive em tempo real. */
export function useReducedMotion(): boolean {
    const [reduced, setReduced] = useState(getInitialReduced);

    useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
        const media = window.matchMedia(QUERY);
        const handleChange = (event: MediaQueryListEvent) => setReduced(event.matches);
        setReduced(media.matches);

        if (typeof media.addEventListener === 'function') {
            media.addEventListener('change', handleChange);
            return () => media.removeEventListener('change', handleChange);
        }

        media.addListener(handleChange);
        return () => media.removeListener(handleChange);
    }, []);

    return reduced;
}
