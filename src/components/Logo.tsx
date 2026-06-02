import React from "react";
import { fonts } from "../tokens/brand";

interface LogoProps {
  size?: number;
  /** "full" = LET'S FIGHT wordmark, "icon" = same ale mniejsze */
  variant?: "full" | "icon";
  /** "light" = na ciemnym tle (biały cień), "dark" = na białym tle */
  theme?: "light" | "dark";
}

/**
 * Logo Let's Fight — czarny "LET'S" + pomarańczowy gradient "FIGHT"
 * Odzwierciedla oryginalny logotyp: duże L i F, reszta liter mniejsza, styl italic/bold
 */
export const Logo: React.FC<LogoProps> = ({ size = 60, variant = "full", theme = "dark" }) => {
  const black = theme === "light" ? "#ffffff" : "#0a0a0a";
  const orange = "#f79716";
  const orangeLight = "#fbb030";

  // Skalowane wymiary — zachowują proporcje oryginału
  const h = size;
  const w = size * 3.8; // szerokość wordmark

  if (variant === "icon") {
    // Uproszczone: LF w kwadracie
    return (
      <svg width={size * 1.4} height={size} viewBox="0 0 84 60" fill="none">
        <defs>
          <linearGradient id="lf-icon-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={orangeLight} />
            <stop offset="100%" stopColor={orange} />
          </linearGradient>
        </defs>
        {/* L — czarne */}
        <text
          x="2" y="50"
          fill={black}
          fontSize="54"
          fontWeight="900"
          fontFamily={fonts.family}
          fontStyle="italic"
        >
          L
        </text>
        {/* F — pomarańczowe */}
        <text
          x="40" y="50"
          fill="url(#lf-icon-grad)"
          fontSize="54"
          fontWeight="900"
          fontFamily={fonts.family}
          fontStyle="italic"
        >
          F
        </text>
      </svg>
    );
  }

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      style={{ display: "block" }}
    >
      <defs>
        <linearGradient id="lf-orange-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={orangeLight} />
          <stop offset="100%" stopColor={orange} />
        </linearGradient>
      </defs>

      {/* ── LET'S ─────────────────────────────────────────── */}
      {/* Duże L */}
      <text
        x="2"
        y={h * 0.85}
        fill={black}
        fontSize={h * 0.95}
        fontWeight="900"
        fontFamily={fonts.family}
        fontStyle="italic"
        letterSpacing="-2"
      >
        L
      </text>

      {/* ET'S — mniejsze, wyżej */}
      <text
        x={h * 0.58}
        y={h * 0.52}
        fill={black}
        fontSize={h * 0.42}
        fontWeight="700"
        fontFamily={fonts.family}
        fontStyle="italic"
        letterSpacing="0.5"
      >
        ET'S
      </text>

      {/* ── FIGHT ─────────────────────────────────────────── */}
      {/* Duże F — pomarańcz gradient */}
      <text
        x={h * 1.18}
        y={h * 0.85}
        fill="url(#lf-orange-grad)"
        fontSize={h * 0.95}
        fontWeight="900"
        fontFamily={fonts.family}
        fontStyle="italic"
        letterSpacing="-2"
      >
        F
      </text>

      {/* IGHT — mniejsze */}
      <text
        x={h * 1.72}
        y={h * 0.85}
        fill="url(#lf-orange-grad)"
        fontSize={h * 0.42}
        fontWeight="700"
        fontFamily={fonts.family}
        fontStyle="italic"
        letterSpacing="0.5"
      >
        IGHT
      </text>
    </svg>
  );
};
