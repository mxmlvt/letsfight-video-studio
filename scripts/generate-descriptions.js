/**
 * Generator opisów YouTube dla Let's Fight
 *
 * Użycie:
 *   node scripts/generate-descriptions.js <slug>         — jeden film
 *   node scripts/generate-descriptions.js --all          — wszystkie z data/*.json
 *
 * Wynik zapisywany do: output/<slug>/opis-youtube.txt
 *
 * Struktura opisu:
 *   - Intro z pliku data/<slug>.json (pole "youtubeDesc") lub auto-generowany
 *   - Checkmarki z kluczowymi punktami (pole "youtubeBullets" lub auto z scen)
 *   - Link do artykułu
 *   - Dane kontaktowe Let's Fight
 *   - Rozdziały z timestampami (z durationInFrames scen)
 *   - CTA + hashtagi
 */

const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..');
const DATA_DIR = path.join(BASE, 'data');
const OUT_DIR = path.join(BASE, 'output');
const FPS = 30;

// ── Branding Let's Fight ─────────────────────────────────────────────────────

const BLOG_BASE_URL = 'https://sklep.letsfight.pl/blog';

const CONTACT = `🌐 sklep.letsfight.pl
✉️ kontakt@letsfight.pl
📱 Instagram: @letsfight.pl`;

const CTA_BOTTOM = `─────────────────────────────────────────────
🔔 Subskrybuj kanał – nowe filmy co tydzień o treningach, sprzęcie i sztukach walki.
👍 Zostaw like jeśli film był pomocny – to dużo znaczy!
─────────────────────────────────────────────
#letsfight #mma #kickboxing #bjj #muaythai #boks #trening #sztukiwalki #sprzętMMA #walka`;

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Zamień liczbę klatek na timestamp MM:SS */
function ts(frames) {
  const s = Math.floor(frames / FPS);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

/** Generuj nazwę rozdziału na podstawie typu sceny i jej treści */
function inferChapterLabel(scene, index) {
  switch (scene.type) {
    case 'hook':
      return index === 0 ? 'Intro' : scene.question?.slice(0, 50) ?? 'Hook';
    case 'intro':
      return index === 0 ? 'Intro' : (scene.hook?.slice(0, 50) ?? 'Intro');
    case 'title':
      return scene.text?.slice(0, 55) ?? 'Tytuł';
    case 'content':
      return scene.headline?.slice(0, 55) ?? 'Treść';
    case 'stat':
      return `${scene.number} – ${scene.label?.slice(0, 40) ?? 'Statystyka'}`;
    case 'comparison':
      return scene.title?.slice(0, 55) ?? 'Porównanie';
    case 'products':
      return scene.headline?.slice(0, 55) ?? 'Produkty Let\'s Fight';
    case 'outro':
      return 'Zamów na sklep.letsfight.pl';
    case 'visual':
      return scene.headline?.slice(0, 55) ?? 'Visual';
    case 'iconlist':
      return scene.headline?.slice(0, 55) ?? 'Lista';
    case 'grid':
      return scene.headline?.slice(0, 55) ?? 'Przegląd';
    default:
      return `Rozdział ${index + 1}`;
  }
}

/** Auto-generuj intro opisu na podstawie tytułu i scen */
function buildAutoDesc(script) {
  const contentScenes = script.scenes.filter(s => s.type === 'content');
  const bullets = contentScenes
    .slice(0, 3)
    .map(s => s.headline)
    .filter(Boolean);

  const intro = `${script.title} – sprawdź wszystko co musisz wiedzieć zanim zdecydujesz.`;

  const bulletLines = bullets.length > 0
    ? bullets.map(b => `✅ ${b}`).join('\n')
    : '✅ Praktyczne informacje krok po kroku\n✅ Porównania i statystyki\n✅ Wybór ekspertów Let\'s Fight';

  return `${intro}\n\n${bulletLines}`;
}

// ── Generuj opis dla jednego sluga ──────────────────────────────────────────

function generateDescription(slug) {
  const scriptPath = path.join(DATA_DIR, `${slug}.json`);

  if (!fs.existsSync(scriptPath)) {
    console.error(`Brak scenariusza: ${scriptPath}`);
    return false;
  }

  const script = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));

  // Upewnij się że folder output/<slug>/ istnieje
  const outDir = path.join(OUT_DIR, slug);
  fs.mkdirSync(outDir, { recursive: true });

  // ── Intro tekst ─────────────────────────────────────────────────────────
  const descBody = script.youtubeDesc
    ? script.youtubeDesc.trim()
    : buildAutoDesc(script);

  // ── Dodatkowe bullety z JSON (opcjonalne pole youtubeBullets) ────────────
  const extraBullets = Array.isArray(script.youtubeBullets)
    ? '\n' + script.youtubeBullets.map(b => `✅ ${b}`).join('\n')
    : '';

  // ── Link do artykułu ────────────────────────────────────────────────────
  const articleLink = `\n📖 Pełny artykuł: ${BLOG_BASE_URL}/${slug}`;

  // ── Kontakt ─────────────────────────────────────────────────────────────
  const contactBlock = `📞 Kontakt z Let's Fight:\n${CONTACT}`;

  // ── Rozdziały z timestampami ────────────────────────────────────────────
  let cumFrames = 0;
  const chaptersStr = script.scenes.map((scene, i) => {
    // Priorytet: chapterLabel w scenie > auto-generowany
    const label = (scene.chapterLabel ?? inferChapterLabel(scene, i)).slice(0, 60);
    const stamp = ts(cumFrames);
    cumFrames += scene.durationInFrames;
    return `${stamp} ${label}`;
  }).join('\n');

  // ── Złóż pełny opis ─────────────────────────────────────────────────────
  const full = [
    descBody,
    extraBullets,
    articleLink,
    '',
    contactBlock,
    '',
    '⏱ ROZDZIAŁY:',
    chaptersStr,
    '',
    CTA_BOTTOM,
  ].join('\n');

  const outPath = path.join(outDir, 'opis-youtube.txt');
  fs.writeFileSync(outPath, full, 'utf8');
  console.log(`✅ ${slug} → ${path.relative(BASE, outPath)}`);
  return true;
}

// ── CLI ──────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);

if (args.includes('--all') || args.length === 0) {
  // Wygeneruj opisy dla wszystkich plików JSON w data/
  if (!fs.existsSync(DATA_DIR)) {
    console.error(`Brak folderu data/. Najpierw uruchom: tsx scripts/pipeline.ts <slug> --fetch-only`);
    process.exit(1);
  }

  const slugs = fs.readdirSync(DATA_DIR)
    .filter(f => f.endsWith('.json') && !f.includes('template'))
    .map(f => f.replace('.json', ''));

  if (slugs.length === 0) {
    console.log('Brak scenariuszy w data/. Uruchom najpierw pipeline.');
    process.exit(0);
  }

  console.log(`Generowanie opisów dla ${slugs.length} filmów...\n`);
  let ok = 0;
  for (const slug of slugs) {
    if (generateDescription(slug)) ok++;
  }
  console.log(`\nGotowe! ${ok}/${slugs.length} opisów wygenerowanych.`);

} else {
  const slug = args[0];
  if (!generateDescription(slug)) {
    process.exit(1);
  }
}
