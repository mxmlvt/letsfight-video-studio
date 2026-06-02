# Let's Fight Video Studio 🥊

Generator filmów YouTube z wpisów blogowych dla **sklep.letsfight.pl**.

## Quickstart

```bash
npm install
cp .env.example .env
```

Uzupełnij `.env` własnym kluczem `ELEVENLABS_API_KEY`.

### Sprawdź font Oswald
```bash
node -e "require('@remotion/google-fonts/Oswald'); console.log('OK')"
# Jeśli błąd → w Root.tsx zmień na "@remotion/google-fonts/Barlow" lub "Jost"
```

### Podgląd w Remotion Studio
```bash
npm run studio
```

---

## Pipeline: wpis → film → opis YouTube

### Krok 1 – Pobierz wpis
```bash
tsx scripts/pipeline.ts <slug> --fetch-only
# Zapisuje: data/<slug>.raw.txt
```

### Krok 2 – Stwórz scenariusz (ręcznie)
Otwórz `data/<slug>.raw.txt`, wklej do Claude **razem z promptem z [`SCENARIO_PROMPT.md`](SCENARIO_PROMPT.md)**.

Prompt wymusza:
- storytelling zamiast kopiowania struktury artykułu
- pole `narration` w każdej scenie (gotowy tekst lektora)
- uczciwe claimy w outro (żadnych zmyślonych „30 marek")
- naturalne polskie etykiety w `comparison` (nie „Kompleks")

Zapisz wynik jako `data/<slug>.json`.

### Krok 3 – Pełny pipeline (głos + render + opis)
```bash
tsx scripts/pipeline.ts <slug>
# Wyniki:
#   output/<slug>/<slug>.mp4
#   output/<slug>/opis-youtube.txt
```

Jeżeli repo zostało sklonowane świeżo z GitHuba, pipeline sam odtworzy brakujące pliki w `public/audio/` podczas generowania głosu.

### Tylko opis YouTube (bez renderu)
```bash
node scripts/generate-descriptions.js <slug>
node scripts/generate-descriptions.js --all   # wszystkie filmy
```

### Render HQ (4K)
```bash
tsx scripts/render-video.ts <slug> --hq
```

---

## Struktura projektu

```
data/           Scenariusze JSON + surowe treści wpisów
output/         Gotowe MP4 + opisy YouTube
public/audio/   Pliki MP3 (auto-generowane przez ElevenLabs)
src/scenes/     Komponenty scen (10 typów)
src/tokens/     Branding Let's Fight (kolory, font)
scripts/        Pipeline, voice, render, opisy
```

`output/`, `public/audio/` i lokalne `.env` nie są commitowane do publicznego repo.

## Typy scen

| Typ         | Opis                                       |
|-------------|---------------------------------------------|
| `intro`     | Duży hook text na ciemnym tle              |
| `title`     | Tytuł odcinka z podtytułem                 |
| `content`   | Headline + lista bulletów z checkmarkami   |
| `stat`      | Duża animowana liczba/statystyka           |
| `comparison`| Porównanie A vs B (dwie karty)             |
| `visual`    | Ikona + hasło (dark/light variant)         |
| `iconlist`  | Lista z ikonami                            |
| `grid`      | Siatka kart z ikonami                      |
| `hook`      | Pytanie + punch + rozwiązanie              |
| `outro`     | CTA + link do sklepu                       |

## Wymagania

- Node 18+
- ffmpeg + ffprobe (dla normalizacji audio)
- WPGraphQL zainstalowany na sklep.letsfight.pl
