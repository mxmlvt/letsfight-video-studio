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
import { AnimatedCheck } from "../components/SVGAccent";
import { ContentSceneData } from "../types";

export const ContentScene: React.FC<{ data: ContentSceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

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

  const bulletsStart = 22;
  const framesPerBullet = Math.min(
    Math.floor((durationInFrames * 0.55) / data.bullets.length),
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
      <AnimatedBackground variant="light" />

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
              fontSize: 58,
              fontWeight: fonts.weights.bold,
              color: colors.navy,
              margin: "0 0 14px",
              lineHeight: 1.15,
              letterSpacing: "0.5px",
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
            }}
          />
        </div>

        {/* Bullet cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {data.bullets.map((bullet, i) => {
            const bulletDelay = bulletsStart + i * framesPerBullet;
            const bulletProgress = spring({
              frame: frame - bulletDelay,
              fps,
              config: springs.pop,
            });
            const bulletX = interpolate(bulletProgress, [0, 1], [70, 0]);
            const bulletOpacity = interpolate(frame - bulletDelay, [0, 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  opacity: bulletOpacity,
                  transform: `translateX(${bulletX}px)`,
                  backgroundColor: colors.bgWhite,
                  border: `1.5px solid ${colors.borderCard}`,
                  borderLeft: `4px solid ${i % 2 === 0 ? colors.teal : colors.cta}`,
                  borderRadius: 16,
                  padding: "20px 32px",
                  boxShadow: "0 2px 12px rgba(10,10,10,0.06)",
                }}
              >
                <AnimatedCheck
                  size={40}
                  delay={bulletDelay + 8}
                  color={i % 2 === 0 ? colors.teal : colors.cta}
                />
                <p
                  style={{
                    fontSize: 34,
                    fontWeight: fonts.weights.medium,
                    color: colors.textDark,
                    margin: 0,
                    lineHeight: 1.35,
                  }}
                >
                  {bullet}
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
