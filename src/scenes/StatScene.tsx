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
import { AnimatedCounter } from "../components/AnimatedCounter";
import { StatSceneData } from "../types";

export const StatScene: React.FC<{ data: StatSceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const orb1X = 20 + noise2D("s-o1x", 0, frame / 100) * 12;
  const orb1Y = 30 + noise2D("s-o1y", 0, frame / 120) * 10;

  const numProgress = spring({ frame: frame - 5, fps, config: { stiffness: 220, damping: 12, mass: 0.9 } });
  const numScale = interpolate(numProgress, [0, 1], [0.4, 1]);
  const numOpacity = interpolate(frame, [5, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const labelProgress = spring({ frame: frame - 30, fps, config: springs.smooth });
  const labelY = interpolate(labelProgress, [0, 1], [35, 0]);
  const labelOpacity = interpolate(frame, [30, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ctxOpacity = interpolate(frame, [52, 68], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ctxY = interpolate(frame, [52, 68], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ringRot = frame * 0.3;
  const ringRot2 = -frame * 0.18;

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
        backgroundColor: colors.navy,
      }}
    >
      {/* Animated gradient BG */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(ellipse 80% 80% at ${orb1X}% ${orb1Y}%,
              rgba(217,28,42,0.28) 0%, transparent 60%),
            radial-gradient(ellipse 60% 60% at 80% 75%,
              rgba(255,85,0,0.15) 0%, transparent 55%)
          `,
        }}
      />

      {/* Decorative SVG rings */}
      <svg
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}
      >
        <circle
          cx="50%" cy="50%"
          r="340"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1.5"
          transform={`rotate(${ringRot}, 960, 540)`}
          strokeDasharray="20 12"
        />
        <circle
          cx="50%" cy="50%"
          r="240"
          fill="none"
          stroke="rgba(217,28,42,0.1)"
          strokeWidth="1"
          transform={`rotate(${ringRot2}, 960, 540)`}
        />
        {[0, 60, 120, 180, 240, 300].map((deg, i) => {
          const rad = (deg + ringRot) * (Math.PI / 180);
          const x = 960 + Math.cos(rad) * 340;
          const y = 540 + Math.sin(rad) * 340;
          const dotOpacity = interpolate(frame, [i * 5, i * 5 + 15], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={4}
              fill={colors.tealLight}
              opacity={dotOpacity * 0.6}
            />
          );
        })}
      </svg>

      {/* Center content */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 140px",
          textAlign: "center",
        }}
      >
        {/* Big animated number */}
        <div
          style={{
            opacity: numOpacity,
            transform: `scale(${numScale})`,
            transformOrigin: "center center",
            lineHeight: 1,
            marginBottom: 12,
          }}
        >
          <AnimatedCounter
            value={data.number}
            delay={5}
            style={{
              fontSize: 190,
              fontWeight: fonts.weights.bold,
              color: colors.textWhite,
              letterSpacing: "-2px",
              display: "block",
            }}
          />
        </div>

        {/* Label */}
        <div
          style={{
            opacity: labelOpacity,
            transform: `translateY(${labelY}px)`,
            maxWidth: 880,
            marginBottom: 24,
          }}
        >
          <p
            style={{
              fontSize: 46,
              fontWeight: fonts.weights.semibold,
              color: "rgba(255,255,255,0.94)",
              margin: 0,
              lineHeight: 1.3,
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            {data.label}
          </p>
        </div>

        {/* Context pill */}
        {data.context && (
          <div
            style={{
              opacity: ctxOpacity,
              transform: `translateY(${ctxY}px)`,
              backgroundColor: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 14,
              padding: "14px 32px",
              maxWidth: 800,
            }}
          >
            <p
              style={{
                fontSize: 28,
                fontWeight: fonts.weights.light,
                color: "rgba(255,255,255,0.62)",
                margin: 0,
                lineHeight: 1.5,
              }}
            >
              {data.context}
            </p>
          </div>
        )}
      </div>

      {data.audioFile && <Audio src={data.audioFile} />}
    </div>
  );
};
