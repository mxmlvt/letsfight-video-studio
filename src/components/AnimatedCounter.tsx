import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

interface AnimatedCounterProps {
  value: string;  // e.g. "87%", "70%", "2 000 000 zł"
  style?: React.CSSProperties;
  delay?: number;
}

function parseValue(raw: string): { prefix: string; num: number; suffix: string } | null {
  if (/\d+[-–]\d+/.test(raw)) return null;

  const match = raw.match(/^([^0-9]*)([0-9][0-9\s]*)([^0-9]*)$/);
  if (!match) return null;

  const num = parseFloat(match[2].replace(/\s/g, ""));
  if (isNaN(num)) return null;

  return { prefix: match[1].trim(), num, suffix: match[3].trim() };
}

function formatNumber(n: number, original: string): string {
  if (original.includes(" ")) {
    return Math.round(n).toLocaleString("pl-PL").replace(/,/g, " ");
  }
  if (Number.isInteger(n)) return String(Math.round(n));
  return n.toFixed(1);
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  style,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const parsed = parseValue(value);

  if (!parsed) {
    const opacity = interpolate(frame - delay, [0, 20], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return <span style={{ opacity, ...style }}>{value}</span>;
  }

  const { prefix, num, suffix } = parsed;

  const countDuration = Math.floor(durationInFrames * 0.65);
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 18, stiffness: 40, mass: 0.8 },
    durationInFrames: countDuration,
  });

  const currentValue = interpolate(progress, [0, 1], [0, num]);
  const displayValue = formatNumber(currentValue, value);

  return (
    <span style={style}>
      {prefix && <span>{prefix}</span>}
      {displayValue}
      {suffix && <span>{suffix}</span>}
    </span>
  );
};
