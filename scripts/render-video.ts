import "dotenv/config";
import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { VideoScript } from "../src/types";
import { VIDEO } from "../src/tokens/brand";

async function renderVideo(slug: string, hq = false) {
  const scriptPath = path.join(process.cwd(), "data", `${slug}.json`);

  if (!fs.existsSync(scriptPath)) {
    throw new Error(`Scenariusz nie znaleziony: ${scriptPath}\nUruchom: tsx scripts/pipeline.ts ${slug}`);
  }

  const script: VideoScript = JSON.parse(fs.readFileSync(scriptPath, "utf-8"));
  const totalFrames = script.scenes.reduce((sum, s) => sum + s.durationInFrames, 0);
  const durationSec = (totalFrames / VIDEO.fps).toFixed(1);

  console.log(`\nRenderowanie: ${script.title}`);
  console.log(`Czas trwania: ${durationSec}s (${totalFrames} klatek)`);
  console.log(`Liczba scen: ${script.scenes.length}`);

  console.log("\nBundlowanie...");
  const bundled = await bundle({
    entryPoint: path.join(process.cwd(), "src", "index.ts"),
    webpackOverride: (config) => config,
    publicDir: path.join(process.cwd(), "public"),
  });

  console.log("Wybieranie kompozycji...");
  const composition = await selectComposition({
    serveUrl: bundled,
    id: VIDEO.compositionId,
    inputProps: { script },
  });

  // Każdy film w swoim folderze: output/<slug>/
  const outputDir = path.join(process.cwd(), "output", slug);
  fs.mkdirSync(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, `${slug}${hq ? "-hq" : ""}.mp4`);

  console.log(hq ? "Renderowanie MP4 [HQ: 4K scale 2×, CRF 12]..." : "Renderowanie MP4 [DRAFT: 1080p]...");
  await renderMedia({
    composition: { ...composition, durationInFrames: totalFrames },
    serveUrl: bundled,
    codec: "h264",
    outputLocation: outputPath,
    inputProps: { script },
    ...(hq ? { scale: 2, crf: 12 } : {}),
    onProgress: ({ progress }) => {
      process.stdout.write(`\r  Postęp: ${Math.round(progress * 100)}%`);
    },
  });

  console.log(`\n\nGotowe! Film zapisany: ${outputPath}`);
  return outputPath;
}

// CLI:
//   draft:      tsx scripts/render-video.ts <slug>
//   produkcja:  tsx scripts/render-video.ts <slug> --hq
const slug = process.argv[2];
if (!slug) {
  console.error("Użycie: tsx scripts/render-video.ts <slug> [--hq]");
  process.exit(1);
}

const hq = process.argv.includes("--hq");
renderVideo(slug, hq).catch((err) => {
  console.error(err);
  process.exit(1);
});
