/**
 * Sync narracji z pliku .md z powrotem do .json
 *
 * Workflow:
 *   1. Edytujesz data/<slug>.narration.md (tylko teksty pod nagłówkami "## Scena X")
 *   2. tsx scripts/sync-narration.ts <slug>
 *   3. Skrypt nadpisuje pole `narration` w data/<slug>.json
 *   4. Regenerujesz audio: tsx scripts/generate-voice.ts <slug>
 */

import fs from "fs";
import path from "path";

const slug = process.argv[2];
if (!slug) {
  console.error("Użycie: tsx scripts/sync-narration.ts <slug>");
  process.exit(1);
}

const mdPath = path.join(process.cwd(), "data", `${slug}.narration.md`);
const jsonPath = path.join(process.cwd(), "data", `${slug}.json`);

if (!fs.existsSync(mdPath)) {
  console.error(`Brak: ${mdPath}`);
  process.exit(1);
}
if (!fs.existsSync(jsonPath)) {
  console.error(`Brak: ${jsonPath}`);
  process.exit(1);
}

const md = fs.readFileSync(mdPath, "utf-8");
const json = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));

// Wyłuskaj sekcje "## Scena N — typ" + tekst pod nią (po pierwszej pustej linii
// po metadanych "**Co widać...**" aż do "---" lub końca pliku)
const sceneRegex = /^##\s+Scena\s+(\d+).*?$([\s\S]*?)(?=^---|\Z)/gm;
const narrations = new Map<number, string>();

let match: RegExpExecArray | null;
while ((match = sceneRegex.exec(md)) !== null) {
  const idx = Number(match[1]);
  const body = match[2];

  // Wytnij blok metadanych "**Co widać na ekranie:**..." aż do następnej pustej linii
  // i ewentualne kolejne bloki **bold:**. Bierzemy ostatni nieprzerwany akapit tekstu.
  const lines = body.split("\n");
  const textLines: string[] = [];
  let inMeta = false;
  let collected = false;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (textLines.length > 0) collected = true;
      continue;
    }
    if (line.startsWith("**Co widać") || line.startsWith("**")) {
      inMeta = true;
      continue;
    }
    if (line.startsWith("-") || line.startsWith("*")) {
      // bullety w metadanych — pomijamy
      continue;
    }
    if (inMeta && (line.startsWith("LEWA") || line.startsWith("PRAWA") || /^[+]/.test(line))) {
      continue;
    }
    if (collected) {
      // znaleźliśmy już akapit narracji, a teraz pojawia się kolejny tekst —
      // doklejamy (np. wielolinijkowa narracja)
      textLines.push(line);
    } else {
      // jeszcze nie wyszliśmy z meta? sprawdź, czy linia wygląda na narrację
      // (zaczyna się od wielkiej litery i nie jest bullet/meta)
      if (/^[A-ZŻŹĆŁŚŃÓĄĘ]/.test(line) || textLines.length > 0) {
        textLines.push(line);
        inMeta = false;
      }
    }
  }

  const narration = textLines.join(" ").trim();
  if (narration) {
    narrations.set(idx, narration);
  }
}

if (narrations.size === 0) {
  console.error("Nie znalazłem żadnej narracji w pliku .md");
  process.exit(1);
}

// Wpisz do JSON
let updated = 0;
for (let i = 0; i < json.scenes.length; i++) {
  const newNarration = narrations.get(i);
  if (newNarration && newNarration !== json.scenes[i].narration) {
    json.scenes[i].narration = newNarration;
    updated++;
    console.log(`  Scena ${i} [${json.scenes[i].type}]: zaktualizowano (${newNarration.length} znaków)`);
  }
}

fs.writeFileSync(jsonPath, JSON.stringify(json, null, 2));
console.log(`\nGotowe. Zaktualizowano ${updated}/${json.scenes.length} narracji w ${jsonPath}`);
console.log(`\nNastępny krok: tsx scripts/generate-voice.ts ${slug}`);
