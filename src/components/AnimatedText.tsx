import React from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

interface AnimatedTextProps {
  children: React.ReactNode;
  delay?: number;
  direction?: "up" | "left" | "right" | "fade";
  style?: React.CSSProperties;
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  children,
  delay = 0,
  direction = "up",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 14, stiffness: 100, mass: 0.8 },
  });

  const opacity = interpolate(frame - delay, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const getTransform = () => {
    const dist = interpolate(progress, [0, 1], [40, 0]);
    switch (direction) {
      case "up":
        return `translateY(${dist}px)`;
      case "left":
        return `translateX(-${dist}px)`;
      case "right":
        return `translateX(${dist}px)`;
      case "fade":
        return "none";
    }
  };

  return (
    <div
      style={{
        opacity,
        transform: getTransform(),
        ...style,
      }}
    >
      {children}
    </div>
  );
};
