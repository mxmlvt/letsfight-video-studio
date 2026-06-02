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
import { IconListSceneData } from "../types";

export const IconListScene: React.FC<{ data: IconListSceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const variant = data.variant ?? "light";
  const isDark = variant === "dark";

  const headlineProgress = spring({ frame: frame - 3, fps, config: springs.pop });
  const headlineY = interpolate(headlineProgress, [0, 1], [40, 0]);
  const headlineOpacity = interpolate(frame, [3, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const underlineW = interpolate(frame, [8, 36], [0, 200], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const itemsStart = 22;
  const framesPerItem = Math.min(
    Math.floor((durationInFrames * 0.5) / data.items.length),
    38
  );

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
      <AnimatedBackground variant={isDark ? "dark" : "light"} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px 120px",
        }}
      >
        {/* Headline block */}
        <div
          style={{
            opacity: headlineOpacity,
            transform: `translateY(${headlineY}px)`,
            marginBottom: 44,
          }}
        >
          <h2
            style={{
              fontSize: 56,
              fontWeight: fonts.weights.bold,
              color: isDark ? colors.textWhite : colors.navy,
              margin: "0 0 14px",
              lineHeight: 1.15,
              textTransform: "uppercase",
              letterSpacing: "0.5px",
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
            }}
          />
        </div>

        {/* Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {data.items.map((item, i) => {
            const itemDelay = itemsStart + i * framesPerItem;
            const itemProgress = spring({
              frame: frame - itemDelay,
              fps,
              config: springs.pop,
            });
            const itemX = interpolate(itemProgress, [0, 1], [70, 0]);
            const itemOpacity = interpolate(frame - itemDelay, [0, 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 28,
                  opacity: itemOpacity,
                  transform: `translateX(${itemX}px)`,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.06)"
                    : colors.bgWhite,
                  border: `1.5px solid ${isDark ? "rgba(255,255,255,0.1)" : colors.borderCard}`,
                  borderRadius: 16,
                  padding: "20px 32px",
                  ...(isDark ? {} : { boxShadow: "0 2px 12px rgba(10,10,10,0.06)" }),
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 14,
                    background: isDark
                      ? "rgba(255,255,255,0.08)"
                      : "linear-gradient(135deg, rgba(217,28,42,0.1), rgba(255,85,0,0.06))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 30,
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>

                <p
                  style={{
                    fontSize: 32,
                    fontWeight: fonts.weights.medium,
                    color: isDark ? "rgba(255,255,255,0.9)" : colors.textDark,
                    margin: 0,
                    lineHeight: 1.4,
                  }}
                >
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {data.audioFile && <Audio src={data.audioFile} />}
    </div>
  );
};
