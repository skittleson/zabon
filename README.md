# زبان — Zabon

A **voice-only** Dari language-learning app, in the style of Duolingo — but with
no typing at all. You listen to a phrase spoken in Dari, read it on screen, and
tap whether you got it. No microphone, no recording — the app never listens.

## How it works

1. Pick a lesson (greetings, politeness, introductions, numbers, family, food).
2. A card shows the phrase in Dari with romanization and English; the audio
   auto-plays — native speaker recordings where available, browser
   text-to-speech (`fa-IR`) as fallback.
3. Tap 👍 **Got it** (+10 XP) or 👎 **Need work** (0 XP — the word comes back
   a couple of cards later, up to twice) to reveal the feedback card, then tap
   **Continue**. **Skip** has no feedback and no XP, and the word comes back at
   the end of the lesson — a lesson completes only once every item has been
   graded 👍/👎 at least once.
4. Keep your daily streak. Per-item progress (Mastered / Need work / Skipped /
   Not tried) and XP are tracked in `localStorage`; the Profile screen shows the
   breakdown and a "Reset all progress" button.

Everything runs in the browser: `localStorage` for progress. No backend, no
accounts, no build step, no frameworks.

## Design

The UI follows the Hallmark "Midnight" design system: a cold night
instrument with a midnight-blue ground, cool white ink, Mona Sans
display type, square-cut surfaces, and a single azure signal. Dark is
the default; the toggle in the top-right switches to a light mode
re-derived from the same tokens. The choice persists in
`localStorage` (`zabon.theme`).

## Run it

It's a static site — serve any directory, e.g.:

```bash
python3 -m http.server 8347
```

Then open <http://127.0.0.1:8347> in Chrome or Edge. Audio works everywhere;
the bundled MP3s play first and browser speech synthesis covers anything missing.

## Lessons

| Lesson | Dari | Level |
|---|---|---|
| Greetings | سلام و احوال | 1 |
| Be polite | ادب | 1 |
| Time & place | زمان و مکان | 1 |
| Introduce yourself | معرفی خود | 2 |
| Numbers & yes/no | اعداد | 2 |
| Colors & nature | رنگ‌ها و طبیعت | 2 |
| Home & tools | خانه و ابزار | 2 |
| Places | مکان‌ها | 2 |
| Describing words | صفت‌ها | 2 |
| Family | خانواده | 3 |
| Food & drink | غذا و نوشیدنی | 3 |
| People & feelings | آدم‌ها و احساسات | 3 |
| Food & market | غذا و بازار | 3 |
| Fruit & pantry | میوه و مواد غذایی | 3 |
| People at work | آدم‌های سر کار | 3 |
| Useful phrases | جمله‌های مفید | 3 |

## Files

| File | Role |
|---|---|
| `index.html` | Four screens: home, lesson, complete, profile |
| `styles.css` | Midnight design system (dark-first, square-cut surfaces, azure accent) |
| `tokens.css` | Design tokens: colors (oklch), type scale, spacing, motion |
| `base.css` | Base element rules from the design system (focus rings, reduced motion) |
| `app.js` | Lesson flow, XP / streak / item progress, persistence |
| `lessons.js` | Lesson content (`window.LESSONS`) |
| `speech.js` | TTS + bundled-audio playback (`window.Speech`) |
| `SHARED-CONTRACT.md` | The interface contract the modules were built against |

## Audio credits

85 of the 104 phrases use **native Dari-speaker audio**:

- **67 clips from [Forvo](https://forvo.com/languages/prs/)** — native speaker
  recordings, licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
  Each speaker is credited on the word's Forvo page (linked per clip in
  `audio/manifest.json`); clips were loudness-normalized to match bundled audio.
- **18 clips from the International Assistance Mission (IAM)** Afghanistan
  language course (<https://www.iam-afghanistan.org>), licensed
  [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/).
  Cut at word-timestamp alignments, loudness-normalized, verified by re-transcription.

The remaining 19 phrases use Microsoft Edge TTS (`fa-IR-DilaraNeural`) as a
synthetic fallback — mostly multi-word sentences Forvo lacks. See
`audio/manifest.json` for per-clip provenance.