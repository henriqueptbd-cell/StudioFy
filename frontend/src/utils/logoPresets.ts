import {
    Crown,
    Flower2,
    Gem,
    HeartPulse,
    Leaf,
    Scissors,
    Smile,
    Sparkles,
    type LucideIcon,
} from 'lucide-react';

export const LOGO_PRESET_PREFIX = 'studiofy:logo:';

export interface LogoPreset {
    id: string;
    label: string;
    icon: LucideIcon;
}

export const LOGO_PRESETS: LogoPreset[] = [
    { id: 'scissors', label: 'Tesoura', icon: Scissors },
    { id: 'sparkles', label: 'Brilho', icon: Sparkles },
    { id: 'flower', label: 'Flor', icon: Flower2 },
    { id: 'heart-pulse', label: 'Clínica', icon: HeartPulse },
    { id: 'gem', label: 'Joia', icon: Gem },
    { id: 'leaf', label: 'Folha', icon: Leaf },
    { id: 'crown', label: 'Coroa', icon: Crown },
    { id: 'smile', label: 'Sorriso', icon: Smile },
];

export function presetLogoValue(id: string): string {
    return `${LOGO_PRESET_PREFIX}${id}`;
}

export function isPresetLogoValue(value?: string | null): boolean {
    return Boolean(value?.startsWith(LOGO_PRESET_PREFIX));
}

export function getLogoPreset(value?: string | null): LogoPreset | undefined {
    if (!value?.startsWith(LOGO_PRESET_PREFIX)) return undefined;
    const id = value.slice(LOGO_PRESET_PREFIX.length);
    return LOGO_PRESETS.find((preset) => preset.id === id);
}
