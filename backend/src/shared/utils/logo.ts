import { z } from 'zod';

export const LOGO_PRESET_PREFIX = 'studiofy:logo:';

const presetLogoPattern = /^studiofy:logo:[a-z0-9-]+$/;

/** Aceita uma URL de imagem comum ou um logo pré-definido do StudioFy. */
export function isValidLogoValue(value: string): boolean {
    if (presetLogoPattern.test(value)) return true;
    try {
        const url = new URL(value);
        if (url.protocol === 'http:' || url.protocol === 'https:') return true;
        return url.protocol === 'data:' && value.startsWith('data:image/');
    } catch {
        return false;
    }
}

export const logoUrlSchema = z
    .string()
    .max(2048, 'Logo muito longo')
    .refine(isValidLogoValue, 'Logo URL inválida')
    .nullable()
    .optional();
