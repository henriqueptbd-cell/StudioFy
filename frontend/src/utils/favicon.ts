import { getReadableTextColor } from '@/utils/color';
import { isPresetLogoValue } from '@/utils/logoPresets';

const DEFAULT_TENANT_COLOR = '#15803d';
const FAVICON_LINK_ID = 'app-favicon';

const STOP_WORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'para', 'em']);
const WORD_SEPARATOR = /[\s\p{P}\p{S}]+/u;
const FIRST_ALPHANUMERIC = /[\p{L}\p{N}]/u;

export interface TenantFaviconSource {
  name: string;
  logoUrl?: string | null;
  primaryColor?: string | null;
}

function normalizeColor(value?: string | null): string {
  const color = value?.trim();
  if (color && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)) {
    return color;
  }
  return DEFAULT_TENANT_COLOR;
}

function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (character) => {
    switch (character) {
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '&':
        return '&amp;';
      case "'":
        return '&apos;';
      default:
        return '&quot;';
    }
  });
}

/**
 * Gera até duas iniciais significativas a partir do nome do estabelecimento.
 * Conectores como "de", "da" e "do" são ignorados para manter o monograma
 * legível ("Nails da Mari" -> "NM").
 */
export function getTenantInitials(name: string): string {
  const words = name.trim().split(WORD_SEPARATOR).filter(Boolean);
  const significantWords = words.filter((word) => !STOP_WORDS.has(word.toLowerCase()));
  const candidates = (significantWords.length > 0 ? significantWords : words).slice(0, 2);
  const initials = candidates.map((word) => word.match(FIRST_ALPHANUMERIC)?.[0] ?? '').join('');
  const fallback = name.trim().match(FIRST_ALPHANUMERIC)?.[0] ?? 'S';
  return (initials || fallback).toUpperCase();
}

function buildMonogramSvg(initials: string, backgroundColor: string): string {
  const textColor = getReadableTextColor(backgroundColor);
  const fontSize = initials.length > 1 ? 30 : 40;
  const baseline = initials.length > 1 ? 43 : 46;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">',
    `<rect width="64" height="64" rx="18" fill="${backgroundColor}" />`,
    `<text x="32" y="${baseline}" text-anchor="middle" fill="${textColor}"`,
    ` font-family="Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"`,
    ` font-size="${fontSize}" font-weight="700">${escapeXml(initials)}</text>`,
    '</svg>',
  ].join('');
}

/** Monta um favicon SVG (data URI) com as iniciais e a cor do estabelecimento. */
export function buildTenantMonogramFavicon(name: string, primaryColor?: string | null): string {
  const backgroundColor = normalizeColor(primaryColor);
  const svg = buildMonogramSvg(getTenantInitials(name), backgroundColor);
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function getImageType(url: string): string | undefined {
  const dataUriMatch = /^data:image\/([a-z0-9.+-]+)/i.exec(url);
  if (dataUriMatch) return `image/${dataUriMatch[1].toLowerCase()}`;

  const path = url.split(/[?#]/)[0].toLowerCase();
  if (path.endsWith('.svg')) return 'image/svg+xml';
  if (path.endsWith('.png')) return 'image/png';
  if (path.endsWith('.jpg') || path.endsWith('.jpeg')) return 'image/jpeg';
  if (path.endsWith('.webp')) return 'image/webp';
  if (path.endsWith('.ico')) return 'image/x-icon';
  if (path.endsWith('.gif')) return 'image/gif';
  return undefined;
}

function getFaviconLink(): HTMLLinkElement {
  const current = document.getElementById(FAVICON_LINK_ID);
  if (current instanceof HTMLLinkElement) return current;

  const existing = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
  if (existing) {
    existing.id = FAVICON_LINK_ID;
    return existing;
  }

  const link = document.createElement('link');
  link.id = FAVICON_LINK_ID;
  link.rel = 'icon';
  document.head.appendChild(link);
  return link;
}

function setFavicon(link: HTMLLinkElement, href: string, type?: string) {
  link.setAttribute('href', href);
  if (type) {
    link.setAttribute('type', type);
  } else {
    link.removeAttribute('type');
  }
}

/**
 * Aplica o favicon do estabelecimento enquanto a página pública estiver
 * montada: usa o logo quando existe e, sem logo, um monograma com a cor da
 * marca. O retorno restaura o favicon padrão do StudioFy.
 */
export function applyTenantFavicon(tenant: TenantFaviconSource): () => void {
  const link = getFaviconLink();
  const originalHref = link.getAttribute('href') ?? '/favicon.svg';
  const originalType = link.getAttribute('type') ?? 'image/svg+xml';
  const monogramHref = buildTenantMonogramFavicon(tenant.name, tenant.primaryColor);
  const logoUrl = tenant.logoUrl?.trim();
  const customLogoUrl = logoUrl && !isPresetLogoValue(logoUrl) ? logoUrl : undefined;
  let cancelled = false;

  if (customLogoUrl) {
    const image = new Image();
    image.onload = () => {
      if (!cancelled) setFavicon(link, customLogoUrl, getImageType(customLogoUrl));
    };
    image.onerror = () => {
      if (!cancelled) setFavicon(link, monogramHref, 'image/svg+xml');
    };
    image.src = customLogoUrl;
  } else {
    setFavicon(link, monogramHref, 'image/svg+xml');
  }

  return () => {
    cancelled = true;
    setFavicon(link, originalHref, originalType);
  };
}
