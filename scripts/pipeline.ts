/**
 * PIPELINE: wpis blogowy → głos → MP4 → opis YouTube
 *
 * Użycie:
 *   tsx scripts/pipeline.ts <slug> [--skip-voice] [--skip-render] [--fetch-only]
 *
 * Przykład:
 *   tsx scripts/pipeline.ts jak-wybrac-rekawice-bokserskie
 *
 * Kroki:
 *   1. Pobierz wpis z WordPress GraphQL (sklep.letsfight.pl)
 *   2. [RĘCZNIE] Wklej treść do Claude → dostań scenariusz JSON → zapisz do data/<slug>.json
 *   3. Wygeneruj audio przez ElevenLabs
 *   4. Renderuj MP4 przez Remotion
 *   5. Wygeneruj opis YouTube
 */

import "dotenv/config";
import path from "path";
import fs from "fs";
import { fetchPost } from "./fetch-post";
import { generateVoiceForScript } from "./generate-voice";
import { VideoScript } from "../src/types";

async function pipeline() {
  const args = process.argv.slice(2);
  const slug = args.find((a) => !a.startsWith("--"));
  const skipVoice = args.includes("--skip-voice");
  const skipRender = args.includes("--skip-render");
  const onlyFetch = args.includes("--fetch-only");

  if (!slug) {
    console.log(`
Let's Fight Video Studio — PIPELINE
=====================================
Użycie: tsx scripts/pipeline.ts <slug> [opcje]

Opcje:
  --fetch-only    Tylko pobierz wpis (krok 1)
  --skip-voice    Pomiń generowanie głosu
  --skip-render   Pomiń renderowanie MP4

Przykład pełny:
  tsx scripts/pipeline.ts jak-wybrac-rekawice-bokserskie

Przykład — tylko pobierz wpis:
  tsx scripts/pipeline.ts jak-wybrac-rekawice-bokserskie --fetch-only
`);
    process.exit(0);
  }

  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const scriptPath = path.join(dataDir, `${slug}.json`);

  // KROK 1: Pobierz wpis blogowy
  console.log(`\n[1/4] Pobieranie wpisu: ${slug}`);
  let content;
  try {
    content = await fetchPost(slug);
    console.log(`  Tytuł: ${content.title}`);
    console.log(`  Długość treści: ${content.content.length} znaków`);

    const rawPath = path.join(dataDir, `${slug}.raw.txt`);
    fs.writeFileSync(
      rawPath,
      `=== TYTUŁ ===\n${content.title}\n\n=== EXCERPT ===\n${content.excerpt || ""}\n\n=== TREŚĆ ===\n${content.content}`
    );
    console.log(`  Treść zapisana do: ${rawPath}`);
  } catch (e) {
    console.error(`  Błąd pobierania: ${e}`);
    process.exitCode = 1;
    return;
  }

  if (onlyFetch) {
    console.log(`\nWpis pobrany. Treść w: data/${slug}.raw.txt`);
    console.log(`\nNastępny krok: wklej treść do Claude i poproś o stworzenie scenariusza JSON.`);
    console.log(`Zapisz scenariusz do: data/${slug}.json`);
    console.log(`\nSzablon JSON: data/template.json`);
    process.exit(0);
  }

  // KROK 2: Sprawdź czy scenariusz istnieje
  console.log(`\n[2/4] Sprawdzanie scenariusza...`);
  if (!fs.existsSync(scriptPath)) {
    console.log(`\n  BRAK SCENARIUSZA!`);
    console.log(`  1. Otwórz: data/${slug}.raw.txt`);
    console.log(`  2. Wklej treść do Claude RAZEM z promptem z: SCENARIO_PROMPT.md`);
    console.log(`     (prompt wymusza storytelling zamiast kopiowania artykułu)`);
    console.log(`  3. Zapisz JSON do: data/${slug}.json`);
    console.log(`\n  Gdy masz JSON, uruchom ponownie: tsx scripts/pipeline.ts ${slug}`);
    process.exit(0);
  }

  const script: VideoScript = JSON.parse(fs.readFileSync(scriptPath, "utf-8"));
  console.log(`  Scenariusz znaleziony: ${script.scenes.length} scen`);

  // KROK 3: Wygeneruj głos
  if (!skipVoice) {
    console.log(`\n[3/4] Generowanie głosu (ElevenLabs)...`);
    const updatedScript = await generateVoiceForScript(script);
    fs.writeFileSync(scriptPath, JSON.stringify(updatedScript, null, 2));
    console.log(`  Głos wygenerowany, scenariusz zaktualizowany.`);
  } else {
    console.log(`\n[3/4] Pomijam generowanie głosu (--skip-voice)`);
  }

  // KROK 4: Render
  if (!skipRender) {
    console.log(`\n[4/4] Renderowanie MP4...`);
    const { execSync } = await import("child_process");
    execSync(`npx tsx scripts/render-video.ts ${slug}`, { stdio: "inherit" });
    console.log(`  Film gotowy!`);
  } else {
    console.log(`\n[4/4] Pomijam render (--skip-render)`);
    console.log(`  Uruchom: tsx scripts/render-video.ts ${slug}`);
  }

  // KROK 5: Opis YouTube (zawsze — nie zależy od renderu)
  console.log(`\n[5/5] Generowanie opisu YouTube...`);
  const descScriptPath = path.join(process.cwd(), "scripts", "generate-descriptions.js");
  if (fs.existsSync(descScriptPath)) {
    try {
      const { execSync } = await import("child_process");
      execSync(`node "${descScriptPath}" ${slug}`, { stdio: "inherit" });
    } catch {
      console.log(`  Pomiń lub uruchom ręcznie: node scripts/generate-descriptions.js ${slug}`);
    }
  }
}

pipeline().catch(console.error).finally(() => setTimeout(() => process.exit(process.exitCode ?? 0), 100));
