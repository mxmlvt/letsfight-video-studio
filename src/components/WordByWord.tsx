import React from "react";
import { useCurrentFrame, interpolate, useVideoConfig } from "remotion";

interface WordByWordProps {
  text: string;
  delay?: number;
  wordsPerSecond?: number;
  style?: React.CSSProperties;
  wordStyle?: React.CSSProperties;
  highlightWords?: string[];
  highlightColor?: string;
}

export const WordByWord: React.FC<WordByWordProps> = ({
  text,
  delay = 0,
  wordsPerSecond = 4,
  style,
  wordStyle,
  highlightWords = [],
  highlightColor = "#ff4455",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const framesPerWord = fps / wordsPerSecond;
  const words = text.split(" ");

  return (
    <span style={{ display: "inline", ...style }}>
      {words.map((word, i) => {
        const wordStart = delay + i * framesPerWord;
        const opacity = interpolate(frame - wordStart, [0, framesPerWord * 0.7], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const y = interpolate(frame - wordStart, [0, framesPerWord * 0.7], [12, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const isHighlighted = highlightWords.some(
          (hw) => word.toLowerCase().replace(/[.,!?]/g, "").includes(hw.toLowerCase())
        );

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity,
              transform: `translateY(${y}px)`,
              marginRight: "0.28em",
              color: isHighlighted ? highlightColor : undefined,
              fontWeight: isHighlighted ? 700 : undefined,
              ...wordStyle,
            }}
          >
            {word}
          </span>
        );
      })}
    </span>
  );
};
