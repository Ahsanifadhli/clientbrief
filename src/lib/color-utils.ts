import chroma from "chroma-js";

export type ColorShades = Record<string, string>;

export type GeneratedPalette = {
  primary: ColorShades;
  secondary: ColorShades;
  accent: ColorShades;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
};

function generateShades(hex: string): ColorShades {
  const base = chroma(hex);
  return {
    "50":  chroma.mix(hex, "#ffffff", 0.93, "lab").hex(),
    "100": chroma.mix(hex, "#ffffff", 0.85, "lab").hex(),
    "200": chroma.mix(hex, "#ffffff", 0.70, "lab").hex(),
    "300": chroma.mix(hex, "#ffffff", 0.52, "lab").hex(),
    "400": chroma.mix(hex, "#ffffff", 0.28, "lab").hex(),
    "500": base.hex(),
    "600": base.darken(0.5).saturate(0.1).hex(),
    "700": base.darken(1.1).saturate(0.2).hex(),
    "800": base.darken(1.9).saturate(0.1).hex(),
    "900": base.darken(2.8).hex(),
  };
}

export function generatePalette(primaryHex: string): GeneratedPalette {
  const base = chroma(primaryHex);
  const hue = base.get("hsl.h");

  const secondaryHex = chroma(primaryHex).set("hsl.h", (hue + 180) % 360).hex();
  const accentHex = chroma(primaryHex).set("hsl.h", (hue + 120) % 360)
    .saturate(0.5).hex();

  const background = chroma.mix(primaryHex, "#ffffff", 0.97, "lab").hex();
  const surface = chroma.mix(primaryHex, "#ffffff", 0.94, "lab").hex();

  // Teks gelap berdasarkan luminance warna primary
  const isDark = base.luminance() < 0.4;
  const text = isDark
    ? chroma(primaryHex).darken(3).desaturate(1).hex()
    : chroma(primaryHex).darken(2.5).desaturate(0.5).hex();
  const textMuted = chroma.mix(text, "#ffffff", 0.4, "lab").hex();

  return {
    primary: generateShades(primaryHex),
    secondary: generateShades(secondaryHex),
    accent: generateShades(accentHex),
    background,
    surface,
    text,
    textMuted,
  };
}

export function isValidHex(hex: string): boolean {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex);
}

// Menentukan warna teks (hitam/putih) berdasarkan kontras background
export function getContrastText(hex: string): string {
  return chroma(hex).luminance() > 0.35 ? "#1a1a1a" : "#ffffff";
}
