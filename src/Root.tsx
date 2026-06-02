import React from "react";
import { Composition } from "remotion";
// Oswald – sprawdź dostępność: node -e "require('@remotion/google-fonts/Oswald')"
// Fallback: zamień na "@remotion/google-fonts/Barlow" lub "@remotion/google-fonts/Jost"
import { loadFont } from "@remotion/google-fonts/Oswald";

const { fontFamily } = loadFont();
import { BlogVideo } from "./compositions/BlogVideo";
import { VideoScript } from "./types";
import { VIDEO, sec } from "./tokens/brand";

// Demo script — podgląd w Remotion Studio
// Odzwierciedla strukturę pierwszego prawdziwego filmu
const demoScript: VideoScript = {
  title: "Dlaczego trenować sztuki walki? Korzyści dla zdrowia",
  slug: "dlaczego-trenowac-sztuki-walki",
  scenes: [
    {
      type: "intro",
      hook: "Miliony ludzi trenują sztuki walki – i mają ku temu bardzo dobre powody...",
      durationInFrames: sec(5),
    },
    {
      type: "title",
      text: "Dlaczego trenować sztuki walki?",
      subtext: "Korzyści dla zdrowia fizycznego i psychicznego",
      durationInFrames: sec(7),
    },
    {
      type: "content",
      headline: "Korzyści fizyczne",
      bullets: [
        "Lepsza kondycja i wytrzymałość sercowo-naczyniowa",
        "Silniejsze mięśnie całego ciała – górna i dolna partia",
        "600 kalorii podczas jednej godziny treningu MMA",
      ],
      durationInFrames: sec(11),
    },
    {
      type: "stat",
      number: "600",
      label: "kalorii spalisz podczas jednej godziny treningu MMA",
      context: "To więcej niż jogging, rower czy pływanie",
      durationInFrames: sec(8),
    },
    {
      type: "content",
      headline: "Korzyści psychiczne",
      bullets: [
        "Redukcja stresu – endorfiny poprawiają nastrój",
        "Wyższa pewność siebie i wiara we własne możliwości",
        "Lepsza koncentracja w pracy i nauce",
      ],
      durationInFrames: sec(11),
    },
    {
      type: "products",
      headline: "Zacznij treningi z Let's Fight",
      products: [
        { name: "Rękawice Leone Thunder" },
        { name: "Rękawice RDX F4 Niebieskie" },
        { name: "Everlast Rękawice Spark Pink" },
        { name: "StormCloud Boxing Pro Białe" },
      ],
      durationInFrames: sec(9),
    },
    {
      type: "outro",
      cta: "Najlepszy sprzęt do sportów walki znajdziesz na naszym sklepie",
      url: "sklep.letsfight.pl",
      durationInFrames: sec(8),
    },
  ],
};

export const Root: React.FC = () => {
  const totalFrames = demoScript.scenes.reduce((sum, s) => sum + s.durationInFrames, 0);

  return (
    <Composition
      id={VIDEO.compositionId}
      component={BlogVideo as any}
      durationInFrames={totalFrames}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
      defaultProps={{ script: demoScript }}
    />
  );
};
