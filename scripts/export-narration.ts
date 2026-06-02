/**
 * Eksport narracji ze scenariusza JSON do edytowalnego pliku Markdown.
 *
 * Użycie:
 *   tsx scripts/export-narration.ts <slug>
 *
 * Zapisuje: data/<slug>.narration.md
 *
 * Tryb pracy:
 *   1. Generujesz JSON (ręcznie lub przez Claude z SCENARIO_PROMPT.md)
 *   2. tsx scripts/export-narration.ts <slug> — tworzy .narration.md
 *   3. Edytujesz .narration.md
 *   4. tsx scripts/sync-narration.ts <slug> — wpychasz zmiany z powrotem
 *   5. tsx scripts/generate-voice.ts <slug>
 *   6. tsx scripts/render-video.ts <slug> --hq
 */

import fs from "fs";
import path from "path";

const slug = process.argv[2];
if (!slug) {
  console.error("Użycie: tsx scripts/export-narration.ts <slug>");
  process.exit(1);
}

const jsonPath = path.join(process.cwd(), "data", `${slug}.json`);
const mdPath = path.join(process.cwd(), "data", `${slug}.narration.md`);

if (!fs.existsSync(jsonPath)) {
  console.error(`Brak scenariusza: ${jsonPath}`);
  process.exit(1);
}

const script = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));

function whatsOnScreen(s: any): string {
  switch (s.type) {
    case "hook":
      return `„${s.question}" + odpowiedź „${s.resolution}"` +
        (s.badges ? ` + badge'y: ${s.badges.join(" / ")}` : "");
    case "intro":
      return `„${s.hook}"`;
    case "title":
      return `Tytuł: „${s.text}"` + (s.subtext ? ` / podtytuł: „${s.subtext}"` : "");
    case "content":
      return `Nagłówek „${s.headline}" + ${s.bullets.length} bullety:\n` +
        s.bullets.map((b: string) => `- ${b}`).join("\n");
    case "stat":
      return `Liczba: ${s.number} + „${s.label}"` +
        (s.context ? ` + kontekst: „${s.context}"` : "");
    case "comparison":
      return `„${s.title}":\n- LEWA: ${s.left.label} → „${s.left.value}" → „${s.left.note ?? ""}"\n- PRAWA: ${s.right.label} → „${s.right.value}" → „${s.right.note ?? ""}"`;
    case "visual":
      return `Ikona ${s.icon} + „${s.headline}"` + (s.subtext ? ` + „${s.subtext}"` : "");
    case "iconlist":
      return `„${s.headline}":\n` + s.items.map((i: any) => `- ${i.icon} ${i.text}`).join("\n");
    case "grid":
      return `„${s.headline}":\n` + s.cards.map((c: any) => `- ${c.icon} ${c.title}${c.subtitle ? " — " + c.subtitle : ""}`).join("\n");
    case "products":
      return `„${s.headline}" + ${s.products.length} produkty:\n` + s.products.map((p: any) => `- ${p.name}`).join("\n");
    case "outro":
      return `Tytuł CTA „${s.headline ?? s.cta}"` +
        (s.benefits ? `\nBenefity:\n${s.benefits.map((b: string) => `- ${b}`).join("\n")}` : "") +
        `\nURL: ${s.url}`;
    default:
      return `(scena typu ${s.type})`;
  }
}

const header = `# Narracje — ${script.title}

Edytuj tylko teksty pod nagłówkami \`## Scena X\`. Nie zmieniaj struktury (nagłówków, numeracji).
Po edycji: \`tsx scripts/sync-narration.ts ${script.slug}\` aby wepchnąć zmiany do JSON-a.

---

`;

const body = script.scenes
  .map((scene: any, i: number) => {
    const type = scene.type;
    const labelHint = scene.chapterLabel ? ` — _${scene.chapterLabel}_` : "";
    return `## Scena ${i} — ${type}${labelHint}

**Co widać na ekranie:**
${whatsOnScreen(scene)}

${scene.narration ?? "(brak narracji)"}
`;
  })
  .join("\n---\n\n");

fs.writeFileSync(mdPath, header + body);
console.log(`Zapisano: ${mdPath}`);
