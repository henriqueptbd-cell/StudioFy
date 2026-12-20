import { describe, expect, it } from 'vitest';
import { isValidLogoValue, logoUrlSchema } from './logo.js';

describe('Logo do estabelecimento', () => {
    it('aceita URL comum e logo pré-definido do StudioFy', () => {
        expect(isValidLogoValue('https://cdn.exemplo.com/logo.png')).toBe(true);
        expect(isValidLogoValue('studiofy:logo:scissors')).toBe(true);
        expect(isValidLogoValue('studiofy:logo:heart-pulse')).toBe(true);
        expect(logoUrlSchema.safeParse('studiofy:logo:scissors').success).toBe(true);
    });

    it('rejeita valores malformados e prefixos inválidos', () => {
        expect(isValidLogoValue('nao-e-uma-url')).toBe(false);
        expect(isValidLogoValue('studiofy:logo:')).toBe(false);
        expect(isValidLogoValue('studiofy:logo:Scissors')).toBe(false);
        expect(isValidLogoValue('javascript:alert(1)')).toBe(false);
        expect(logoUrlSchema.safeParse('nao-e-uma-url').success).toBe(false);
    });

    it('aceita remoção do logo com null ou ausente', () => {
        expect(logoUrlSchema.safeParse(null).success).toBe(true);
        expect(logoUrlSchema.safeParse(undefined).success).toBe(true);
    });
});
