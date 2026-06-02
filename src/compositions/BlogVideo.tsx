import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import {
  TransitionSeries,
  springTiming,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { VideoScript, SceneData } from "../types";
import { IntroScene } from "../scenes/IntroScene";
import { TitleScene } from "../scenes/TitleScene";
import { ContentScene } from "../scenes/ContentScene";
import { StatScene } from "../scenes/StatScene";
import { ComparisonScene } from "../scenes/ComparisonScene";
import { OutroScene } from "../scenes/OutroScene";
import { HookScene } from "../scenes/HookScene";
import { VisualScene } from "../scenes/VisualScene";
import { IconListScene } from "../scenes/IconListScene";
import { GridScene } from "../scenes/GridScene";
import { ProductsScene } from "../scenes/ProductsScene";
import { ProgressBar } from "../components/ProgressBar";

const TRANSITION_FRAMES = 26;

interface BlogVideoProps {
  script: VideoScript;
}

function renderScene(scene: SceneData) {
  switch (scene.type) {
    case "hook":
      return <HookScene data={scene} />;
    case "intro":
      return <IntroScene data={scene} />;
    case "title":
      return <TitleScene data={scene} />;
    case "content":
      return <ContentScene data={scene} />;
    case "stat":
      return <StatScene data={scene} />;
    case "comparison":
      return <ComparisonScene data={scene} />;
    case "outro":
      return <OutroScene data={scene} />;
    case "visual":
      return <VisualScene data={scene} />;
    case "iconlist":
      return <IconListScene data={scene} />;
    case "grid":
      return <GridScene data={scene} />;
    case "products":
      return <ProductsScene data={scene} />;
  }
}

function resolveAudio(scene: SceneData): SceneData {
  if (!scene.audioFile) return scene;
  const resolved = scene.audioFile.startsWith("/")
    ? staticFile(scene.audioFile.slice(1))
    : scene.audioFile;
  return { ...scene, audioFile: resolved } as SceneData;
}

function getTransition(scene: SceneData) {
  if (scene.type === "intro") {
    return slide({ direction: "from-right" });
  }
  if (scene.type === "visual") {
    return fade();
  }
  if (scene.type === "stat" || scene.type === "comparison") {
    return fade();
  }
  if (scene.type === "outro") {
    return fade();
  }
  return slide({ direction: "from-right" });
}

export const BlogVideo: React.FC<BlogVideoProps> = ({ script }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <TransitionSeries>
        {script.scenes.map((scene, i) => (
          <React.Fragment key={i}>
            <TransitionSeries.Sequence
              durationInFrames={scene.durationInFrames}
            >
              {renderScene(resolveAudio(scene))}
            </TransitionSeries.Sequence>

            {i < script.scenes.length - 1 && (
              <TransitionSeries.Transition
                presentation={getTransition(scene)}
                timing={springTiming({
                  config: { damping: 200 },
                  durationInFrames: TRANSITION_FRAMES,
                })}
              />
            )}
          </React.Fragment>
        ))}
      </TransitionSeries>

      <ProgressBar />
    </AbsoluteFill>
  );
};
