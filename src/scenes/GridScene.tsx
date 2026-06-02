import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Audio,
  Easing,
} from "remotion";
import { colors, fonts, springs } from "../tokens/brand";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { GridSceneData } from "../types";

export const GridScene: React.FC<{ data: GridSceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleY = interpolate(frame, [0, 20], [-20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const underlineW = interpolate(frame, [8, 36], [0, 200], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const fadeOut = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        fontFamily: fonts.family,
        overflow: "hidden",
        opacity: fadeOut,
      }}
    >
      <AnimatedBackground variant="light" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "60px 80px",
          gap: 48,
        }}
      >
        {/* Headline + underline */}
        <div
          style={{
            opacity: titleOpacity,
            transform: `translateY(${titleY}px)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <h2
            style={{
              fontSize: 44,
              fontWeight: fonts.weights.bold,
              color: colors.navy,
              textAlign: "center",
              margin: 0,
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}
          >
            {data.headline}
          </h2>
          <div
            style={{
              height: 4,
              width: underlineW,
              background: `linear-gradient(90deg, ${colors.teal}, ${colors.cta})`,
              borderRadius: 2,
              margin: "12px auto 0",
            }}
          />
        </div>

        {/* Cards row */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: 24,
            width: "100%",
          }}
        >
          {data.cards.map((card, i) => {
            const cardDelay = i * 10 + 14;
            const cardProgress = spring({
              frame: frame - cardDelay,
              fps,
              config: springs.pop,
            });
            const cardScale = interpolate(cardProgress, [0, 1], [0.8, 1]);
            const cardOpacity = interpolate(frame - cardDelay, [0, 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: 16,
                  backgroundColor: colors.bgWhite,
                  border: `1.5px solid ${colors.borderCard}`,
                  borderRadius: 20,
                  padding: "40px 24px",
                  boxShadow: "0 2px 12px rgba(10,10,10,0.06)",
                  opacity: cardOpacity,
                  transform: `scale(${cardScale})`,
                  transformOrigin: "center center",
                }}
              >
                <div
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 20,
                    background:
                      "linear-gradient(135deg, rgba(217,28,42,0.1), rgba(255,85,0,0.06))",
                    border: "1.5px solid rgba(217,28,42,0.18)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 40,
                    marginBottom: 4,
                  }}
                >
                  {card.icon}
                </div>

                <p
                  style={{
                    fontSize: 26,
                    fontWeight: fonts.weights.bold,
                    color: colors.navy,
                    margin: 0,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  {card.title}
                </p>

                {card.subtitle && (
                  <p
                    style={{
                      fontSize: 20,
                      fontWeight: fonts.weights.regular,
                      color: colors.textMuted,
                      margin: 0,
                      lineHeight: 1.4,
                    }}
                  >
                    {card.subtitle}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {data.audioFile && <Audio src={data.audioFile} />}
    </div>
  );
};
