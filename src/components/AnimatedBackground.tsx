import React from "react";
import { useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { colors } from "../tokens/brand";

interface AnimatedBackgroundProps {
  variant?: "dark" | "light";
}

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
  variant = "light",
}) => {
  const frame = useCurrentFrame();

  const orb1X = 15 + noise2D("orb1x", 0, frame / 120) * 14;
  const orb1Y = 20 + noise2D("orb1y", 0, frame / 140) * 10;
  const orb2X = 78 + noise2D("orb2x", 0, frame / 100) * 12;
  const orb2Y = 68 + noise2D("orb2y", 0, frame / 90) * 10;
  const orb3X = 50 + noise2D("orb3x", 0, frame / 160) * 8;
  const orb3Y = 48 + noise2D("orb3y", 0, frame / 150) * 8;

  if (variant === "light") {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: colors.bgWhite,
          overflow: "hidden",
        }}
      >
        {/* Pomarańczowe orby — delikatne na białym tle */}
        <div
          style={{
            position: "absolute",
            width: 1000,
            height: 1000,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(247,151,22,0.07) 0%, transparent 65%)`,
            left: `${orb1X}%`,
            top: `${orb1Y}%`,
            transform: "translate(-50%, -50%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 700,
            height: 700,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(247,151,22,0.05) 0%, transparent 65%)`,
            left: `${orb2X}%`,
            top: `${orb2Y}%`,
            transform: "translate(-50%, -50%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 500,
            height: 500,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(10,10,10,0.025) 0%, transparent 65%)`,
            left: `${orb3X}%`,
            top: `${orb3Y}%`,
            transform: "translate(-50%, -50%)",
          }}
        />
        {/* Delikatna siatka */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `
              linear-gradient(rgba(247,151,22,0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(247,151,22,0.04) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />
      </div>
    );
  }

  // Dark variant — pure black z pomarańczowymi akcentami
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: colors.navyDeep,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(247,151,22,0.18) 0%, transparent 65%)`,
          left: `${orb1X}%`,
          top: `${orb1Y}%`,
          transform: "translate(-50%, -50%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(247,151,22,0.1) 0%, transparent 65%)`,
          left: `${orb2X}%`,
          top: `${orb2Y}%`,
          transform: "translate(-50%, -50%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(250,168,48,0.07) 0%, transparent 65%)`,
          left: `${orb3X}%`,
          top: `${orb3Y}%`,
          transform: "translate(-50%, -50%)",
        }}
      />
      {/* Dot grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
        }}
      />
    </div>
  );
};
