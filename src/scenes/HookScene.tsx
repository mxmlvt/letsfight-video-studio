import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Audio,
  Img,
  staticFile,
} from "remotion";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { colors, fonts, springs } from "../tokens/brand";
import { HookSceneData } from "../types";

export const HookScene: React.FC<{ data: HookSceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const punchAt = data.punchFrame ?? 100;

  const line1Y = interpolate(
    spring({ frame: frame - 0, fps, config: springs.smooth }),
    [0, 1],
    [50, 0]
  );
  const line1Opacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const line2Y = interpolate(
    spring({ frame: frame - 16, fps, config: springs.smooth }),
    [0, 1],
    [50, 0]
  );
  const line2Opacity = interpolate(frame, [16, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bankSlide = spring({ frame: frame - 55, fps, config: springs.pop });
  const bankX = interpolate(bankSlide, [0, 1], [300, 0]);
  const bankEntryOpacity = interpolate(frame, [55, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bankPunchScale = interpolate(
    frame,
    [punchAt - 1, punchAt + 3, punchAt + 10, punchAt + 22],
    [1, 1.45, 0.82, 0.9],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const bankPunchRotate = interpolate(
    frame,
    [punchAt - 1, punchAt + 4, punchAt + 14, punchAt + 28],
    [0, -8, 10, -2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const xProgress = spring({
    frame: frame - punchAt,
    fps,
    config: { stiffness: 700, damping: 9, mass: 0.4 },
  });
  const xScale = interpolate(xProgress, [0, 1], [0, 1]);
  const xOpacity = interpolate(frame, [punchAt, punchAt + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const shakeX = interpolate(
    frame,
    [punchAt, punchAt + 2, punchAt + 4, punchAt + 6, punchAt + 8, punchAt + 10],
    [0, -10, 12, -7, 5, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const resFrame = punchAt + 28;
  const resY = interpolate(
    spring({ frame: frame - resFrame, fps, config: springs.smooth }),
    [0, 1],
    [40, 0]
  );
  const resOpacity = interpolate(frame, [resFrame, resFrame + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const badgeFrame = resFrame + 22;
  const badgeOpacity = interpolate(frame, [badgeFrame, badgeFrame + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fadeOut = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const badges = data.badges ?? [];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        fontFamily: fonts.family,
        overflow: "hidden",
        opacity: fadeOut,
        transform: `translateX(${shakeX}px)`,
      }}
    >
      <AnimatedBackground variant="light" />

      {/* Top-right logo */}
      <div
        style={{
          position: "absolute",
          top: 36,
          right: 60,
          opacity: interpolate(frame, [20, 40], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <Img
          src={staticFile("images/logo.png")}
          style={{ height: 110, objectFit: "contain", display: "block" }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 160px",
          gap: 0,
        }}
      >
        {/* Question block */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 10,
            marginBottom: 40,
          }}
        >
          {data.question.includes(",") && (
            <div style={{ opacity: line1Opacity, transform: `translateY(${line1Y}px)` }}>
              <p
                style={{
                  fontSize: 44,
                  fontWeight: fonts.weights.medium,
                  color: colors.textBody,
                  margin: 0,
                  letterSpacing: "0.5px",
                  lineHeight: 1.2,
                  textTransform: "uppercase",
                }}
              >
                {data.question.split(",")[0].trim()}
              </p>
            </div>
          )}
          <div style={{ opacity: line2Opacity, transform: `translateY(${line2Y}px)` }}>
            <p
              style={{
                fontSize: data.question.includes(",") ? 72 : 60,
                fontWeight: fonts.weights.bold,
                color: colors.navy,
                margin: 0,
                letterSpacing: "-1px",
                lineHeight: 1.1,
                textTransform: "uppercase",
              }}
            >
              {data.question.includes(",")
                ? data.question.split(",").slice(1).join(",").trim()
                : data.question}
            </p>
          </div>
        </div>

        {/* Punch visual */}
        <div
          style={{
            opacity: bankEntryOpacity,
            transform: `translateX(${bankX}px)`,
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 40,
          }}
        >
          <div
            style={{
              width: 140,
              height: 140,
              borderRadius: 28,
              background: "rgba(10,10,10,0.07)",
              border: `2px solid rgba(10,10,10,0.15)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 72,
              transform: `scale(${bankPunchScale}) rotate(${bankPunchRotate}deg)`,
              transformOrigin: "center center",
              position: "relative",
            }}
          >
            {(data as any).icon ?? "🥊"}
          </div>

          {/* ❌ overlay */}
          <div
            style={{
              position: "absolute",
              top: -12,
              right: -20,
              width: 80,
              height: 80,
              borderRadius: "50%",
              background: colors.teal,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 4px 24px rgba(217,28,42,0.5)`,
              opacity: xOpacity,
              transform: `scale(${xScale})`,
              transformOrigin: "center center",
            }}
          >
            <span
              style={{
                color: "#fff",
                fontSize: 42,
                fontWeight: fonts.weights.bold,
                lineHeight: 1,
                marginTop: -2,
              }}
            >
              ✕
            </span>
          </div>
        </div>

        {/* Resolution */}
        <div
          style={{
            opacity: resOpacity,
            transform: `translateY(${resY}px)`,
            textAlign: "center",
            marginBottom: 28,
          }}
        >
          <p
            style={{
              fontSize: 50,
              fontWeight: fonts.weights.semibold,
              color: colors.teal,
              margin: 0,
              letterSpacing: "0.5px",
              lineHeight: 1.2,
              textTransform: "uppercase",
            }}
          >
            {data.resolution}
          </p>
        </div>

        {/* Badge pills */}
        {badges.length > 0 && (
          <div
            style={{
              opacity: badgeOpacity,
              display: "flex",
              gap: 16,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {badges.map((badge, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: i === 0 ? colors.teal : colors.cta,
                  color: colors.textWhite,
                  borderRadius: 100,
                  padding: "10px 28px",
                  fontSize: 24,
                  fontWeight: fonts.weights.semibold,
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                }}
              >
                {badge}
              </div>
            ))}
          </div>
        )}
      </div>

      {data.audioFile && (
        <Audio src={data.audioFile} />
      )}
    </div>
  );
};
