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
import { IntroSceneData } from "../types";

export const IntroScene: React.FC<{ data: IntroSceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const floatY = noise2D("intro-float", 0, frame / 80) * 5;

  const topBarW = interpolate(frame, [0, 28], [0, 100], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const hookProgress = spring({
    frame: frame - 12,
    fps,
    config: springs.pop,
  });
  const hookScale = interpolate(hookProgress, [0, 1], [0.7, 1]);
  const hookOpacity = interpolate(frame, [12, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tagOpacity = interpolate(frame, [38, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tagY = interpolate(frame, [38, 52], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const ctaBlink = frame % 50 < 25 ? 1 : 0.6;

  const fadeOut = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const parts = data.hook.split(/(?<=[?!])\s+/);
  const hookMain = parts[0] || data.hook;
  const hookSub = parts.slice(1).join(" ");

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: colors.navyDeep,
        position: "relative",
        fontFamily: fonts.family,
        overflow: "hidden",
        opacity: fadeOut,
      }}
    >
      {/* Noise-driven gradient background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(ellipse 70% 70% at ${40 + noise2D("bg1x", 0, frame / 200) * 20}% ${30 + noise2D("bg1y", 0, frame / 180) * 15}%,
              rgba(217,28,42,0.22) 0%, transparent 60%),
            radial-gradient(ellipse 60% 60% at ${70 + noise2D("bg2x", 0, frame / 220) * 15}% ${65 + noise2D("bg2y", 0, frame / 200) * 12}%,
              rgba(255,85,0,0.10) 0%, transparent 60%)
          `,
        }}
      />

      {/* Dot grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.035) 1px, transparent 1px)`,
          backgroundSize: "52px 52px",
        }}
      />

      {/* Top accent line — draws in */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 5,
          width: `${topBarW}%`,
          background: `linear-gradient(90deg, ${colors.teal}, ${colors.cta})`,
        }}
      />

      {/* CENTER — hook text */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 160px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            opacity: hookOpacity,
            transform: `scale(${hookScale}) translateY(${floatY}px)`,
            transformOrigin: "center center",
          }}
        >
          <h1
            style={{
              fontSize: 88,
              fontWeight: fonts.weights.bold,
              color: colors.textWhite,
              lineHeight: 1.1,
              margin: 0,
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}
          >
            {hookMain}
          </h1>

          {hookSub && (
            <p
              style={{
                fontSize: 52,
                fontWeight: fonts.weights.light,
                color: colors.tealLight,
                margin: "22px 0 0",
                lineHeight: 1.3,
                letterSpacing: "0.5px",
              }}
            >
              {hookSub}
            </p>
          )}
        </div>
      </div>

      {/* BOTTOM — brand tag */}
      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: tagOpacity,
          transform: `translateY(${tagY}px)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            border: `1px solid rgba(247,151,22,0.45)`,
            borderRadius: 999,
            padding: "12px 36px",
            backgroundColor: "rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: colors.cta,
              opacity: ctaBlink,
            }}
          />
          <Img
            src={staticFile("images/logo-white.png")}
            style={{ height: 90, objectFit: "contain", display: "block" }}
          />
        </div>
      </div>

      {data.audioFile && <Audio src={data.audioFile} />}
    </div>
  );
};
