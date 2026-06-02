import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Audio,
  Img,
  staticFile,
  Easing,
} from "remotion";
import { colors, fonts, springs } from "../tokens/brand";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { AnimatedCheck } from "../components/SVGAccent";
import { OutroSceneData } from "../types";

// Domyślne wartości używane gdy scena nie nadpisuje. Trzymane uczciwie —
// żadnych „30 marek" gdy w rzeczywistości jest 14.
const CTA_DEFAULTS = {
  headline: "Sprawdź sprzęt w sklepie Let's Fight",
  benefits: [
    "Sprawdzone marki w jednym miejscu",
    "Szybka wysyłka",
    "Bezpieczne zwroty",
  ],
  subline: "Zamów teraz →",
};

export const OutroScene: React.FC<{ data: OutroSceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headline = data.headline ?? data.cta ?? CTA_DEFAULTS.headline;
  const benefits = data.benefits && data.benefits.length > 0
    ? data.benefits
    : CTA_DEFAULTS.benefits;
  const subline = data.subline ?? CTA_DEFAULTS.subline;
  const url = data.url ?? "sklep.letsfight.pl";

  const logoProgress = spring({ frame, fps, config: springs.pop });
  const logoScale = interpolate(logoProgress, [0, 1], [0.7, 1]);
  const logoOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headlineProgress = spring({ frame: frame - 16, fps, config: springs.smooth });
  const headlineY = interpolate(headlineProgress, [0, 1], [35, 0]);
  const headlineOpacity = interpolate(frame, [16, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const dividerW = interpolate(frame, [32, 52], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        fontFamily: fonts.family,
        overflow: "hidden",
      }}
    >
      <AnimatedBackground variant="light" />

      {/* Two-column layout */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "stretch",
        }}
      >
        {/* LEFT — copy */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "60px 80px 60px 120px",
            borderRight: `1px solid ${colors.borderCard}`,
          }}
        >
          {/* Logo */}
          <div
            style={{
              opacity: logoOpacity,
              transform: `scale(${logoScale})`,
              transformOrigin: "left center",
              marginBottom: 36,
            }}
          >
            <Img
              src={staticFile("images/logo.png")}
              style={{ height: 130, objectFit: "contain", display: "block" }}
            />
          </div>

          {/* Headline */}
          <h2
            style={{
              fontSize: 52,
              fontWeight: fonts.weights.bold,
              color: colors.navy,
              lineHeight: 1.2,
              margin: "0 0 28px",
              opacity: headlineOpacity,
              transform: `translateY(${headlineY}px)`,
              letterSpacing: "0.5px",
              textTransform: "uppercase",
            }}
          >
            {headline}
          </h2>

          {/* CTA divider */}
          <div
            style={{
              width: `${dividerW}%`,
              maxWidth: 380,
              height: 3,
              background: `linear-gradient(90deg, ${colors.teal}, transparent)`,
              borderRadius: 2,
              marginBottom: 28,
            }}
          />

          {/* Benefits */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {benefits.map((benefit, i) => {
              const d = 54 + i * 12;
              const op = interpolate(frame, [d, d + 16], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const x = interpolate(frame, [d, d + 16], [28, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              });
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    opacity: op,
                    transform: `translateX(${x}px)`,
                  }}
                >
                  <AnimatedCheck size={32} delay={d + 4} color={colors.teal} />
                  <span
                    style={{
                      fontSize: 28,
                      fontWeight: fonts.weights.regular,
                      color: colors.textBody,
                    }}
                  >
                    {benefit}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT — URL card */}
        <div
          style={{
            width: 500,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "60px 50px",
            gap: 20,
          }}
        >
          {/* URL card */}
          {(() => {
            const d = 60;
            const op = interpolate(frame, [d, d + 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const y = interpolate(frame, [d, d + 18], [28, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                style={{
                  width: "100%",
                  opacity: op,
                  transform: `translateY(${y}px)`,
                  background: `linear-gradient(135deg, rgba(247,151,22,0.1), rgba(247,151,22,0.05))`,
                  border: `2px solid rgba(247,151,22,0.4)`,
                  borderRadius: 20,
                  padding: "36px 32px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 12 }}>🛒</div>
                <div
                  style={{
                    fontSize: 14,
                    color: colors.textMuted,
                    textTransform: "uppercase",
                    letterSpacing: "2px",
                    marginBottom: 12,
                  }}
                >
                  Sklep
                </div>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: fonts.weights.bold,
                    color: colors.navy,
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  {url}
                </div>
              </div>
            );
          })()}

          {/* CTA subline */}
          {(() => {
            const d = 80;
            const op = interpolate(frame, [d, d + 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                style={{
                  opacity: op,
                  fontSize: 20,
                  fontWeight: fonts.weights.medium,
                  color: colors.teal,
                  textAlign: "center",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                {subline}
              </div>
            );
          })()}
        </div>
      </div>

      {data.audioFile && <Audio src={data.audioFile} />}
    </div>
  );
};
