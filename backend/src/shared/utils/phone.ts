/** Mantém apenas os dígitos do telefone. */
export function phoneDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Normaliza um telefone brasileiro para os dígitos locais (DDD + número).
 * Remove o prefixo 55 quando ele vier junto. Usado para dados herdados da loja.
 */
export function normalizeLocalPhone(value: string): string {
  const digits = phoneDigits(value);
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) {
    return digits.slice(2);
  }
  return digits;
}
