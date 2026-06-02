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
import { noise2D } from "@remotion/noise";
import { colors, fonts, springs } from "../tokens/brand";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { TitleSceneData } from "../types";

export const TitleScene: React.FC<{ data: TitleSceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const barH = interpolate(frame, [3, 30], [0, 100], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const titleProgress = spring({ frame: frame - 8, fps, config: springs.pop });
  const titleX = interpolate(titleProgress, [0, 1], [-100, 0]);
  const titleOpacity = interpolate(frame, [8, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const subProgress = spring({ frame: frame - 30, fps, config: springs.smooth });
  const subY = interpolate(subProgress, [0, 1], [30, 0]);
  const subOpacity = interpolate(frame, [30, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const badgeOpacity = interpolate(frame, [48, 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const titleFloat = noise2D("title-float", 0, frame / 100) * 4;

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

      {/* Vertical accent bar */}
      <div
        style={{
          position: "absolute",
          left: 80,
          top: "50%",
          transform: "translateY(-50%)",
          width: 6,
          height: `${barH}%`,
          maxHeight: 380,
          background: `linear-gradient(180deg, ${colors.teal}, ${colors.cta})`,
          borderRadius: 3,
        }}
      />

      {/* Right decorative circle */}
      <div
        style={{
          position: "absolute",
          right: -200,
          top: "50%",
          transform: "translateY(-50%)",
          width: 700,
          height: 700,
          borderRadius: "50%",
          border: `1.5px solid ${colors.borderLight}`,
          opacity: 0.8,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -100,
          top: "50%",
          transform: "translateY(-50%)",
          width: 500,
          height: 500,
          borderRadius: "50%",
          border: `1px solid rgba(255,85,0,0.1)`,
        }}
      />

      {/* Content */}
      <div
        style={{
          position: "absolute",
          left: 130,
          right: 200,
          top: "50%",
          transform: "translateY(-50%)",
        }}
      >
        {/* Brand badge */}
        <div
          style={{
            opacity: badgeOpacity,
            marginBottom: 24,
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            backgroundColor: `rgba(247,151,22,0.08)`,
            border: `1px solid rgba(247,151,22,0.3)`,
            borderRadius: 999,
            padding: "10px 28px",
          }}
        >
          <Img
            src={staticFile("images/logo.png")}
            style={{ height: 90, objectFit: "contain", display: "block" }}
          />
        </div>

        {/* Main title */}
        <h1
          style={{
            fontSize: 72,
            fontWeight: fonts.weights.bold,
            color: colors.navy,
            lineHeight: 1.12,
            margin: "0 0 28px",
            opacity: titleOpacity,
            transform: `translateX(${titleX}px) translateY(${titleFloat}px)`,
            letterSpacing: "0.5px",
            textTransform: "uppercase",
          }}
        >
          {data.text}
        </h1>

        {/* Subtext */}
        {data.subtext && (
          <p
            style={{
              fontSize: 32,
              fontWeight: fonts.weights.regular,
              color: colors.textBody,
              margin: 0,
              lineHeight: 1.5,
              opacity: subOpacity,
              transform: `translateY(${subY}px)`,
            }}
          >
            {data.subtext}
          </p>
        )}
      </div>

      {data.audioFile && <Audio src={data.audioFile} />}
    </div>
  );
};
