import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import { colors } from "../tokens/brand";

// Rysująca się linia
interface DrawingLineProps {
  d: string;
  delay?: number;
  duration?: number;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
}

export const DrawingLine: React.FC<DrawingLineProps> = ({
  d,
  delay = 0,
  duration = 40,
  stroke = colors.teal,
  strokeWidth = 3,
  fill = "none",
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - delay, [0, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const { strokeDasharray, strokeDashoffset } = evolvePath(progress, d);

  return (
    <path
      d={d}
      stroke={stroke}
      strokeWidth={strokeWidth}
      fill={fill}
      strokeDasharray={strokeDasharray}
      strokeDashoffset={strokeDashoffset}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
};

// Rysujący się tick / checkmark
export const AnimatedCheck: React.FC<{
  size?: number;
  delay?: number;
  color?: string;
  x?: number;
  y?: number;
}> = ({ size = 40, delay = 0, color = colors.cta, x = 0, y = 0 }) => {
  const frame = useCurrentFrame();
  const circleProgress = interpolate(frame - delay, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const checkProgress = interpolate(frame - delay, [15, 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const r = size / 2;
  const cx = x + r;
  const cy = y + r;

  const circleD = `M ${cx},${cy - r} A ${r},${r} 0 1,1 ${cx - 0.01},${cy - r}`;
  const { strokeDasharray: cda, strokeDashoffset: cdo } = evolvePath(circleProgress, circleD);

  const checkD = `M ${cx - r * 0.35},${cy} L ${cx - r * 0.05},${cy + r * 0.3} L ${cx + r * 0.4},${cy - r * 0.25}`;
  const { strokeDasharray: kda, strokeDashoffset: kdo } = evolvePath(checkProgress, checkD);

  return (
    <svg width={size} height={size} viewBox={`${x} ${y} ${size} ${size}`} overflow="visible">
      <path
        d={circleD}
        stroke={color}
        strokeWidth={size * 0.08}
        fill="none"
        strokeDasharray={cda}
        strokeDashoffset={cdo}
        strokeLinecap="round"
      />
      <path
        d={checkD}
        stroke={color}
        strokeWidth={size * 0.1}
        fill="none"
        strokeDasharray={kda}
        strokeDashoffset={kdo}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

// Pulsujące kółko — dekoracyjny element
export const PulsingDot: React.FC<{
  color?: string;
  size?: number;
  delay?: number;
}> = ({ color = colors.cta, size = 12, delay = 0 }) => {
  const frame = useCurrentFrame();
  const pulse = ((frame - delay) % 60) / 60;
  const outerScale = 1 + pulse * 0.8;
  const outerOpacity = (1 - pulse) * 0.5;

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <div
        style={{
          position: "absolute",
          inset: -size * 0.5,
          borderRadius: "50%",
          border: `2px solid ${color}`,
          transform: `scale(${outerScale})`,
          opacity: outerOpacity,
        }}
      />
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          backgroundColor: color,
        }}
      />
    </div>
  );
};
