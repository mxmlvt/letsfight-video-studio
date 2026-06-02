export const colors = {
  // Let's Fight — Czarny + Pomarańczowy #f79716 na białym tle
  navy: "#0a0a0a",           // czarny — główny kolor ciemny, tła dark scen
  navyDeep: "#000000",       // pure black dla gradientów

  teal: "#f79716",           // GŁÓWNY akcent — pomarańcz Let's Fight
  tealLight: "#faa830",      // jaśniejszy pomarańcz
  cta: "#f79716",            // CTA — pomarańcz (taki sam)
  ctaDark: "#e08810",        // ciemniejszy wariant

  // Light palette — białe tło
  bgLight: "#f8f8f8",        // prawie biały
  bgWhite: "#ffffff",        // czysta biel
  bgCard: "rgba(255,255,255,0.95)",

  // Text
  textDark: "#0a0a0a",       // czarny tekst na jasnym tle
  textBody: "#1a1a1a",       // treść
  textMuted: "#888888",      // wyciszony
  textWhite: "#ffffff",
  textWhiteMuted: "rgba(255,255,255,0.72)",

  // Borders
  borderLight: "rgba(247,151,22,0.22)",
  borderCard: "rgba(10,10,10,0.09)",
} as const;

export const fonts = {
  family: "Oswald, sans-serif",
  weights: {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export const VIDEO = {
  width: 1920,
  height: 1080,
  fps: 30,
  compositionId: "BlogVideo",
} as const;

export const sec = (s: number) => Math.round(s * VIDEO.fps);

// Spring presets
export const springs = {
  pop: { stiffness: 300, damping: 14, mass: 0.8 },
  smooth: { stiffness: 80, damping: 16, mass: 1.0 },
  snap: { stiffness: 400, damping: 20, mass: 0.6 },
  dramatic: { stiffness: 50, damping: 14, mass: 1.2 },
} as const;
