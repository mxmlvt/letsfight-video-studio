import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Audio,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { colors, fonts, springs } from "../tokens/brand";
import { VisualSceneData } from "../types";

export const VisualScene: React.FC<{ data: VisualSceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const variant = data.variant ?? "dark";

  const orb1X = 20 + noise2D("v-o1x", 0, frame / 100) * 12;
  const orb1Y = 30 + noise2D("v-o1y", 0, frame / 120) * 10;
  const orb2X = 75 + noise2D("v-o2x", 0, frame / 90) * 10;
  const orb2Y = 65 + noise2D("v-o2y", 0, frame / 110) * 8;

  const iconProgress = spring({ frame: frame - 0, fps, config: springs.pop });
  const iconScale = interpolate(iconProgress, [0, 1], [0.4, 1]);
  const iconOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headlineProgress = spring({ frame: frame - 20, fps, config: springs.smooth });
  const headlineY = interpolate(headlineProgress, [0, 1], [40, 0]);
  const headlineOpacity = interpolate(frame, [20, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const subtextOpacity = interpolate(frame, [40, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fadeOut = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isDark = variant === "dark";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        fontFamily: fonts.family,
        overflow: "hidden",
        opacity: fadeOut,
        backgroundColor: isDark ? colors.navyDeep : colors.bgLight,
      }}
    >
      {isDark && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `
              radial-gradient(ellipse 80% 80% at ${orb1X}% ${orb1Y}%,
                rgba(217,28,42,0.25) 0%, transparent 60%),
              radial-gradient(ellipse 60% 60% at ${orb2X}% ${orb2Y}%,
                rgba(255,85,0,0.15) 0%, transparent 55%)
            `,
          }}
        />
      )}
      {!isDark && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `
              radial-gradient(ellipse 70% 70% at ${orb1X}% ${orb1Y}%,
                rgba(217,28,42,0.07) 0%, transparent 60%),
              radial-gradient(ellipse 50% 50% at ${orb2X}% ${orb2Y}%,
                rgba(255,85,0,0.05) 0%, transparent 55%)
            `,
          }}
        />
      )}

      {/* Center content */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "0 140px",
          gap: 28,
        }}
      >
        {/* Icon circle */}
        <div
          style={{
            opacity: iconOpacity,
            transform: `scale(${iconScale})`,
            transformOrigin: "center center",
            ...(isDark
              ? {
                  width: 160,
                  height: 160,
                  borderRadius: 80,
                  background: "rgba(217,28,42,0.18)",
                  border: "2px solid rgba(217,28,42,0.5)",
                  boxShadow: "0 0 60px rgba(217,28,42,0.3)",
                  fontSize: 80,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }
              : {
                  width: 140,
                  height: 140,
                  borderRadius: 70,
                  background:
                    "linear-gradient(135deg, rgba(217,28,42,0.12), rgba(255,85,0,0.08))",
                  border: "1.5px solid rgba(217,28,42,0.25)",
                  fontSize: 72,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }),
          }}
        >
          {data.icon}
        </div>

        {/* Headline */}
        <div
          style={{
            opacity: headlineOpacity,
            transform: `translateY(${headlineY}px)`,
          }}
        >
          <h1
            style={
              isDark
                ? {
                    fontSize: 80,
                    fontWeight: fonts.weights.bold,
                    color: colors.textWhite,
                    letterSpacing: "1px",
                    lineHeight: 1.15,
                    margin: 0,
                    textTransform: "uppercase",
                  }
                : {
                    fontSize: 76,
                    fontWeight: fonts.weights.bold,
                    color: colors.navy,
                    letterSpacing: "0.5px",
                    lineHeight: 1.15,
                    margin: 0,
                    textTransform: "uppercase",
                  }
            }
          >
            {data.headline}
          </h1>
        </div>

        {/* Subtext */}
        {data.subtext && (
          <div style={{ opacity: subtextOpacity }}>
            <p
              style={
                isDark
                  ? {
                      fontSize: 34,
                      fontWeight: fonts.weights.light,
                      color: "rgba(255,255,255,0.6)",
                      margin: 0,
                    }
                  : {
                      fontSize: 32,
                      fontWeight: fonts.weights.regular,
                      color: colors.textBody,
                      margin: 0,
                    }
              }
            >
              {data.subtext}
            </p>
          </div>
        )}
      </div>

      {data.audioFile && <Audio src={data.audioFile} />}
    </div>
  );
};
