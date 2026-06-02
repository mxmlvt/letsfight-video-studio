import "dotenv/config";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { VideoScript } from "../src/types";

const API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "CLuTGacrAhcIhaJslbXt";

if (!API_KEY) {
  console.error("Błąd: brak ELEVENLABS_API_KEY w .env");
  process.exit(1);
}
// Domyślnie multilingual_v2 — wyższa jakość polskiej narracji niż turbo.
// Override przez .env: ELEVENLABS_MODEL=eleven_flash_v2_5 (taniej, niższa jakość)
const MODEL_ID = process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2";
const FPS = 30;

// Normalizacja polskiego tekstu — zapobiega błędnemu czytaniu przez TTS
function normalizePolishText(text: string): string {
  return text
    // Zakresy liczb przed rozwinięciem jednostek
    .replace(/(\d+)\s*[-–]\s*(\d+)\s*%/g, "od $1 do $2 procent")
    .replace(/(\d+)\s*[-–]\s*(\d+)\s*zł/g, "od $1 do $2 złotych")
    .replace(/(\d+)\s*[-–]\s*(\d+)\s*dni/g, "od $1 do $2 dni")
    .replace(/(\d+)\s*[-–]\s*(\d+)\s*kg/g, "od $1 do $2 kilogramów")
    .replace(/(\d+)\s*[-–]\s*(\d+)\s*cm/g, "od $1 do $2 centymetrów")
    .replace(/(\d+)\s*[-–]\s*(\d+)/g, "od $1 do $2")
    // Jednostki
    .replace(/(\d[\d\s]*)\s*%/g, "$1 procent")
    .replace(/(\d[\d\s]*)\s*zł/g, "$1 złotych")
    .replace(/(\d[\d\s]*)\s*kg\b/g, "$1 kilogramów")
    .replace(/(\d[\d\s]*)\s*cm\b/g, "$1 centymetrów")
    .replace(/(\d[\d\s]*)\s*mm\b/g, "$1 milimetrów")
    .replace(/(\d[\d\s]*)\s*oz\b/g, "$1 uncji")
    // Czas
    .replace(/(\d+)\s*h\b/g, "$1 godzin")
    .replace(/(\d+)\s*min\b/g, "$1 minut")
    .replace(/(\d+)\s*sek\b/g, "$1 sekund")
    // Duże liczby ze spacjami (50 000 → 50000 dla TTS)
    .replace(/(\d+)\s(\d{3})\s(\d{3})/g, "$1$2$3")
    .replace(/(\d+)\s(\d{3})/g, "$1$2")
    // Specyficzne frazy
    .replace(/\b24\s+godzin\b/g, "dwadzieścia cztery godziny")
    // Skróty — klient nie lubi spelling-out po literach ("em em a" zgrzyta).
    // Zostawiamy TTS żeby przeczytał natywnie (multilingual_v2 zna te skróty).
    // Jedyny wyjątek: BJJ — bo bez spell-outu wychodzi "bidżidżej" mieszane PL/EN.
    .replace(/\bBJJ\b/g, "be jot jot")
    // URL fixes
    .replace(/([a-z0-9]+)\.pl\b/gi, "$1 kropka pl")
    // Czyszczenie
    .replace(/\s+/g, " ")
    .trim();
}

// Tekst mówiony per typ sceny
function getSceneNarration(scene: VideoScript["scenes"][number]): string {
  // Jeśli scena ma pole narration, użyj go bezpośrednio
  if ((scene as any).narration) return normalizePolishText((scene as any).narration);

  let text: string;
  switch (scene.type) {
    case "hook":
      text = `${scene.question} ${scene.resolution}${scene.badges ? " " + scene.badges.join(". ") : ""}`;
      break;
    case "intro":
      text = scene.hook;
      break;
    case "title":
      text = scene.subtext
        ? `${scene.text}. ${scene.subtext}`
        : scene.text;
      break;
    case "content":
      text = `${scene.headline}. ${scene.bullets.join(". ")}`;
      break;
    case "stat":
      text = scene.context
        ? `${scene.number}. ${scene.label}. ${scene.context}`
        : `${scene.number}. ${scene.label}`;
      break;
    case "comparison":
      text = `${scene.title}. ${scene.left.label}: ${scene.left.value}. ${scene.right.label}: ${scene.right.value}${scene.right.note ? `. ${scene.right.note}` : ""}.`;
      break;
    case "outro": {
      // Preferuj `narration` z JSON-a (najlepiej napisać ją ręcznie w scenariuszu).
      // Fallback: zbuduj z `cta` + benefits — bez hardkodu marketingowego.
      const parts = [scene.cta];
      if ((scene as any).benefits?.length) {
        parts.push((scene as any).benefits.join(". ") + ".");
      }
      parts.push(`Wejdź na ${scene.url} i zamów już dziś!`);
      text = parts.join(" ");
      break;
    }
    case "visual":
      text = scene.subtext ? `${scene.headline}. ${scene.subtext}` : scene.headline;
      break;
    case "iconlist":
      text = `${scene.headline}. ${scene.items.map(i => i.text).join(". ")}`;
      break;
    case "grid":
      text = `${scene.headline}. ${scene.cards.map(c => c.subtitle ? `${c.title}: ${c.subtitle}` : c.title).join(". ")}`;
      break;
    case "products":
      text = `${scene.headline}. ${scene.products.map(p => p.name).join(". ")}. Sprawdź wszystkie produkty na sklep kropka letsfight kropka pl.`;
      break;
  }
  return normalizePolishText(text);
}

async function generateAudio(text: string, outputPath: string): Promise<number> {
  console.log(`  Narracja: "${text.slice(0, 80)}..."`);

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": API_KEY as string,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: MODEL_ID,
        voice_settings: {
          // 0.45 — kompromis: bardziej spójna intonacja niż 0.35, wciąż ekspresyjna.
          stability: 0.45,
          similarity_boost: 0.85,
          style: 0.30,
          use_speaker_boost: true,
        },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`ElevenLabs error ${res.status}: ${err}`);
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  const tmpPath = outputPath + ".tmp.mp3";
  fs.writeFileSync(tmpPath, buffer);

  // Normalizacja głośności do -16 LUFS — eliminuje skoki głośności między scenami
  try {
    execSync(
      `ffmpeg -y -i "${tmpPath}" -af loudnorm=I=-16:TP=-1.5:LRA=11 "${outputPath}"`,
      { stdio: "ignore" }
    );
    fs.unlinkSync(tmpPath);
  } catch {
    // ffmpeg niedostępny — użyj surowego pliku
    fs.renameSync(tmpPath, outputPath);
  }

  // Rzeczywisty czas trwania przez ffprobe
  let durationSec: number;
  try {
    const probe = execSync(
      `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${outputPath}"`,
      { encoding: "utf-8" }
    ).trim();
    durationSec = parseFloat(probe);
  } catch {
    // ffprobe niedostępny — szacowanie na podstawie rozmiaru pliku
    const normalizedBuffer = fs.readFileSync(outputPath);
    durationSec = normalizedBuffer.length / 16000;
  }
  console.log(`  Zapisano: ${path.basename(outputPath)} (${durationSec.toFixed(1)}s)`);

  return durationSec;
}

export async function generateVoiceForScript(script: VideoScript): Promise<VideoScript> {
  const audioDir = path.join(process.cwd(), "public", "audio", script.slug);
  fs.mkdirSync(audioDir, { recursive: true });

  const updatedScript: VideoScript = {
    ...script,
    scenes: [...script.scenes],
  };

  for (let i = 0; i < script.scenes.length; i++) {
    const scene = script.scenes[i];
    const narration = getSceneNarration(scene);
    const audioFile = path.join(audioDir, `scene-${i}.mp3`);
    const publicPath = `/audio/${script.slug}/scene-${i}.mp3`;

    console.log(`\nScena ${i + 1}/${script.scenes.length} [${scene.type}]`);
    const durationSec = await generateAudio(narration, audioFile);

    // Czas trwania = audio + ogon ciszy (płynne przejścia)
    // Outro skracamy do 0.5s żeby nie wisieć przez 10s na statycznej karcie URL
    // (klient zwrócił uwagę że końcówki są za długie).
    const tailSec = scene.type === "outro" ? 0.5 : 1.6;
    const durationInFrames = Math.max(
      Math.ceil((durationSec + tailSec) * FPS),
      90
    );

    updatedScript.scenes[i] = {
      ...scene,
      audioFile: publicPath,
      durationInFrames,
    } as any;
  }

  return updatedScript;
}

// CLI: tsx scripts/generate-voice.ts <slug> [--skip-existing] [--scenes 0,1,2]
if (process.argv[1]?.includes("generate-voice") && process.argv[2]) {
  const args = process.argv.slice(2);
  const slug = args[0];
  const skipExisting = args.includes("--skip-existing");
  const scenesArg = args.find((a) => a.startsWith("--scenes=") || a === "--scenes");
  let onlyScenes: Set<number> | null = null;

  if (scenesArg) {
    const idx = args.indexOf("--scenes");
    const val = scenesArg.includes("=") ? scenesArg.split("=")[1] : args[idx + 1];
    onlyScenes = new Set(val.split(",").map(Number));
  }

  const scriptPath = path.join(process.cwd(), "data", `${slug}.json`);

  if (!fs.existsSync(scriptPath)) {
    console.error(`Scenariusz nie istnieje: ${scriptPath}`);
    process.exit(1);
  }

  const script: VideoScript = JSON.parse(fs.readFileSync(scriptPath, "utf-8"));
  console.log(`Generowanie głosu dla: ${script.title}`);
  console.log(`Głos: ${VOICE_ID}`);
  console.log(`Model: ${MODEL_ID}`);
  if (skipExisting) console.log(`Tryb: pomijaj istniejące pliki audio`);
  if (onlyScenes) console.log(`Sceny: ${[...onlyScenes].join(", ")}`);
  console.log(`Liczba scen: ${script.scenes.length}`);

  const audioDir = path.join(process.cwd(), "public", "audio", slug);
  // KLUCZOWE: utwórz folder audio. Bez tego writeFileSync pada na scenie 0
  // (folder generuje tylko generateVoiceForScript, nie ten blok CLI).
  fs.mkdirSync(audioDir, { recursive: true });

  // Wrap generateVoiceForScript with selective logic
  (async () => {
    const updatedScript: VideoScript = { ...script, scenes: [...script.scenes] };

    for (let i = 0; i < script.scenes.length; i++) {
      if (onlyScenes && !onlyScenes.has(i)) {
        console.log(`\nScena ${i + 1}/${script.scenes.length} [${script.scenes[i].type}] — pomijam`);
        continue;
      }

      const audioFile = path.join(audioDir, `scene-${i}.mp3`);

      if (skipExisting && fs.existsSync(audioFile)) {
        console.log(`\nScena ${i + 1}/${script.scenes.length} [${script.scenes[i].type}] — plik istnieje, pomijam`);
        continue;
      }

      const scene = script.scenes[i];
      const narration = getSceneNarration(scene);
      const publicPath = `/audio/${script.slug}/scene-${i}.mp3`;

      console.log(`\nScena ${i + 1}/${script.scenes.length} [${scene.type}]`);
      const durationSec = await generateAudio(narration, audioFile);
      const durationInFrames = Math.max(Math.ceil((durationSec + 1.6) * FPS), 90);

      updatedScript.scenes[i] = { ...scene, audioFile: publicPath, durationInFrames } as any;
    }

    fs.writeFileSync(scriptPath, JSON.stringify(updatedScript, null, 2));
    console.log(`\nGotowe! Zaktualizowano: ${scriptPath}`);
  })().catch((err) => {
    // Wyjdź z kodem !=0, żeby batch (&&) zatrzymał się zamiast renderować ciszę.
    console.error(err);
    process.exit(1);
  });
}
