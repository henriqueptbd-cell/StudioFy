import { useCallback, useEffect, useRef, useState } from 'react';

/** Tempo da animação de saída dos modais em `index.css`. */
const EXIT_DURATION_MS = 160;

/**
 * Permite tocar uma animação de saída antes de avisar o pai para desmontar o
 * modal. Ignora chamadas repetidas para não fechar duas vezes.
 */
export function useAnimatedClose(onClose: () => void) {
  const [isClosing, setIsClosing] = useState(false);
  const closingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setIsClosing(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onCloseRef.current();
    }, EXIT_DURATION_MS);
  }, []);

  return { isClosing, requestClose };
}
