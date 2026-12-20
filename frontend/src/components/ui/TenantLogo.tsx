import React from 'react';
import { BrandMark } from '@/components/ui/BrandMark';
import { cn } from '@/utils/cn';
import { getReadableTextColor } from '@/utils/color';
import { getLogoPreset, isPresetLogoValue } from '@/utils/logoPresets';

type LogoSize = 'sm' | 'md' | 'lg';

interface TenantLogoProps {
    logoUrl?: string | null;
    name?: string | null;
    color?: string | null;
    size?: LogoSize;
    className?: string;
}

const BOX_CLASS: Record<LogoSize, string> = {
    sm: 'size-9 rounded-xl',
    md: 'size-12 rounded-2xl',
    lg: 'size-16 rounded-2xl',
};

const ICON_CLASS: Record<LogoSize, string> = {
    sm: 'size-4',
    md: 'size-5',
    lg: 'size-7',
};

/** Renderiza logo customizado, logo pré-definido do StudioFy ou a marca padrão. */
export const TenantLogo: React.FC<TenantLogoProps> = ({
    logoUrl,
    name,
    color,
    size = 'md',
    className,
}) => {
    if (!logoUrl) {
        return <BrandMark color={color} small={size === 'sm'} />;
    }

    if (isPresetLogoValue(logoUrl)) {
        const preset = getLogoPreset(logoUrl);
        if (preset) {
            const Icon = preset.icon;
            return (
                <span
                    aria-label={`Logo ${preset.label}`}
                    role="img"
                    className={cn(
                        'flex shrink-0 items-center justify-center',
                        BOX_CLASS[size],
                        className,
                    )}
                    style={{
                        backgroundColor: color || 'var(--primary-color, #15803d)',
                        color: getReadableTextColor(color),
                    }}
                >
                    <Icon className={ICON_CLASS[size]} strokeWidth={2.2} aria-hidden="true" />
                </span>
            );
        }
    }

    return (
        <img
            src={logoUrl}
            alt={name ? `Logo de ${name}` : 'Logo do estabelecimento'}
            className={cn('shrink-0 object-cover', BOX_CLASS[size], className)}
        />
    );
};
