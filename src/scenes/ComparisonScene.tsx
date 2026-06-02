import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Audio,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { colors, fonts, springs } from "../tokens/brand";
import { ComparisonSceneData } from "../types";

export const ComparisonScene: React.FC<{ data: ComparisonSceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const orb1X = 20 + noise2D("c-o1x", 0, frame / 100) * 12;
  const orb1Y = 30 + noise2D("c-o1y", 0, frame / 120) * 10;

  const titleOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(frame, [0, 18], [-24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const leftProgress = spring({ frame: frame - 14, fps, config: springs.pop });
  const leftX = interpolate(leftProgress, [0, 1], [-80, 0]);
  const leftOpacity = interpolate(frame, [14, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rightProgress = spring({ frame: frame - 26, fps, config: springs.pop });
  const rightX = interpolate(rightProgress, [0, 1], [80, 0]);
  const rightOpacity = interpolate(frame, [26, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rightValProgress = spring({ frame: frame - 40, fps, config: { stiffness: 350, damping: 12, mass: 0.7 } });
  const rightValScale = interpolate(rightValProgress, [0, 1], [0.5, 1]);

  const glowPulse = 0.18 + Math.sin(frame / 20) * 0.08;

  const vsOpacity = interpolate(frame, [20, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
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
        backgroundColor: colors.navyDeep,
      }}
    >
      {/* Animated gradient BG */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(ellipse 80% 80% at ${orb1X}% ${orb1Y}%,
              rgba(217,28,42,0.2) 0%, transparent 60%),
            radial-gradient(ellipse 60% 60% at 80% 75%,
              rgba(255,85,0,0.1) 0%, transparent 55%)
          `,
        }}
      />

      {/* Dot grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px)`,
          backgroundSize: "52px 52px",
        }}
      />

      {/* Title */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
        }}
      >
        <p
          style={{
            fontSize: 26,
            fontWeight: fonts.weights.medium,
            color: "rgba(255,255,255,0.52)",
            letterSpacing: "4px",
            textTransform: "uppercase",
            margin: 0,
          }}
        >
          {data.title}
        </p>
      </div>

      {/* Two cards + VS */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 0,
          padding: "0 80px",
        }}
      >
        {/* LEFT card — negative */}
        <div
          style={{
            flex: 1,
            opacity: leftOpacity,
            transform: `translateX(${leftX}px)`,
            background: "rgba(255,255,255,0.04)",
            border: "1.5px solid rgba(255,255,255,0.1)",
            borderRadius: "24px 0 0 24px",
            padding: "52px 48px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 16,
          }}
        >
          <p
            style={{
              fontSize: 18,
              fontWeight: fonts.weights.medium,
              color: "rgba(255,255,255,0.42)",
              letterSpacing: "2.5px",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            {data.left.label}
          </p>

          <div
            style={{
              fontSize: 110,
              fontWeight: fonts.weights.bold,
              color: "rgba(255,255,255,0.28)",
              letterSpacing: "-3px",
              lineHeight: 1,
            }}
          >
            {data.left.value}
          </div>

          {data.left.note && (
            <p
              style={{
                fontSize: 22,
                fontWeight: fonts.weights.light,
                color: "rgba(255,255,255,0.35)",
                margin: 0,
                lineHeight: 1.4,
              }}
            >
              {data.left.note}
            </p>
          )}

          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              backgroundColor: "rgba(220,80,80,0.18)",
              border: "1.5px solid rgba(220,80,80,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              color: "rgba(220,80,80,0.8)",
              marginTop: 8,
            }}
          >
            ✕
          </div>
        </div>

        {/* VS */}
        <div
          style={{
            opacity: vsOpacity,
            zIndex: 2,
            width: 56,
            height: 56,
            borderRadius: "50%",
            backgroundColor: colors.navyDeep,
            border: `2px solid rgba(255,255,255,0.15)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            fontSize: 15,
            fontWeight: fonts.weights.bold,
            color: "rgba(255,255,255,0.4)",
            letterSpacing: "1px",
          }}
        >
          VS
        </div>

        {/* RIGHT card — positive */}
        <div
          style={{
            flex: 1,
            opacity: rightOpacity,
            transform: `translateX(${rightX}px)`,
            background: `rgba(217,28,42,${glowPulse})`,
            border: `2px solid rgba(217,28,42,0.55)`,
            borderRadius: "0 24px 24px 0",
            padding: "52px 48px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 16,
            boxShadow: `0 0 60px rgba(217,28,42,0.2), inset 0 0 40px rgba(217,28,42,0.06)`,
          }}
        >
          <p
            style={{
              fontSize: 18,
              fontWeight: fonts.weights.medium,
              color: colors.tealLight,
              letterSpacing: "2.5px",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            {data.right.label}
          </p>

          <div
            style={{
              fontSize: 110,
              fontWeight: fonts.weights.bold,
              color: colors.cta,
              letterSpacing: "-3px",
              lineHeight: 1,
              transform: `scale(${rightValScale})`,
              transformOrigin: "center center",
            }}
          >
            {data.right.value}
          </div>

          {data.right.note && (
            <p
              style={{
                fontSize: 22,
                fontWeight: fonts.weights.medium,
                color: "rgba(255,255,255,0.75)",
                margin: 0,
                lineHeight: 1.4,
              }}
            >
              {data.right.note}
            </p>
          )}

          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              backgroundColor: `rgba(217,28,42,0.25)`,
              border: `1.5px solid ${colors.teal}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              color: colors.tealLight,
              marginTop: 8,
            }}
          >
            ✓
          </div>
        </div>
      </div>

      {data.audioFile && <Audio src={data.audioFile} />}
    </div>
  );
};
