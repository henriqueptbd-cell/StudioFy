type Rgb = [number, number, number];

function parseHexColor(value?: string | null): Rgb | null {
  if (!value) return null;
  const hex = value.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    return [
      parseInt(hex[0] + hex[0], 16),
      parseInt(hex[1] + hex[1], 16),
      parseInt(hex[2] + hex[2], 16),
    ];
  }
  if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  }
  return null;
}

function toLinear(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance([red, green, blue]: Rgb): number {
  return 0.2126 * toLinear(red) + 0.7152 * toLinear(green) + 0.0722 * toLinear(blue);
}

function toHex([red, green, blue]: Rgb): string {
  return `#${[red, green, blue]
    .map((channel) => Math.round(channel).toString(16).padStart(2, '0'))
    .join('')}`;
}

/**
 * Escolhe branco ou quase-preto para texto sobre uma cor de fundo, garantindo
 * o maior contraste possível. Uma cor muito clara escolhida pelo
 * estabelecimento não deixa o botão ilegível.
 */
export function getReadableTextColor(backgroundColor?: string | null): '#ffffff' | '#09090b' {
  const rgb = parseHexColor(backgroundColor);
  if (!rgb) return '#ffffff';
  const luminance = relativeLuminance(rgb);
  const contrastWithWhite = 1.05 / (luminance + 0.05);
  const contrastWithBlack = (luminance + 0.05) / 0.05;
  return contrastWithBlack > contrastWithWhite ? '#09090b' : '#ffffff';
}

/**
 * Escurece a cor do estabelecimento quando necessário para ela ser usada como
 * texto sobre fundo claro, preservando o tom original.
 */
export function getAccessibleColorOnLight(color?: string | null, fallback = '#15803d'): string {
  let rgb = parseHexColor(color) ?? parseHexColor(fallback) ?? ([21, 128, 61] as Rgb);
  while (relativeLuminance(rgb) > 0.18) {
    rgb = rgb.map((channel) => Math.round(channel * 0.92)) as Rgb;
  }
  return toHex(rgb);
}
