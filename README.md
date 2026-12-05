# زبان — Zabon

A **voice-only** Dari language-learning app, in the style of Duolingo — but with
no typing at all. You listen to a phrase spoken in Dari, repeat it out loud, and
the app grades your pronunciation.

## How it works

1. Pick a lesson (greetings, politeness, introductions, numbers, family, food).
2. The app speaks a phrase in Dari — native speaker recordings where available,
   browser text-to-speech (`fa-AF`/`fa-IR`) as fallback.
3. Tap **Speak** and say the phrase back — speech recognition grades it.
   Stuck? Tap **Skip** to move on (no XP, no heart lost).
4. Earn XP (+10 exact, +5 close), keep your daily streak, and mind your 3 hearts.
   Per-item progress (answered / skipped) is tracked in `localStorage`.

Everything runs in the browser: the Web Speech API for voice, `localStorage` for
progress. No backend, no accounts, no build step, no frameworks.

## Design

The UI follows the Hallmark "Midnight" design system: a cold night
instrument with a midnight-blue ground, cool white ink, Mona Sans
display type, square-cut surfaces, and a single azure signal. Dark is
the default; the toggle in the top-right switches to a light mode
re-derived from the same tokens. The choice persists in
`localStorage` (`zabon.theme`).

## Run it

The microphone requires a secure context, so serve it from localhost:

```bash
python3 -m http.server 8347
```

Then open <http://127.0.0.1:8347> in Chrome or Edge (best Web Speech support)
and allow microphone access when prompted. Browsers without speech recognition
fall back to listen-and-repeat mode automatically.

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
| `index.html` | Three screens: home, lesson, complete |
| `styles.css` | Midnight design system (dark-first, square-cut surfaces, azure accent) |
| `tokens.css` | Design tokens: colors (oklch), type scale, spacing, motion |
| `base.css` | Base element rules from the design system (focus rings, reduced motion) |
| `app.js` | Lesson flow, XP / streak / hearts, persistence |
| `lessons.js` | Lesson content (`window.LESSONS`) |
| `speech.js` | TTS + speech recognition + scoring (`window.Speech`) |
| `SHARED-CONTRACT.md` | The interface contract the modules were built against |

## Audio credits

20 of the 104 phrases use **native Dari-speaker audio** extracted from the
International Assistance Mission (IAM) Afghanistan language course
(<https://www.iam-afghanistan.org>), licensed under
[CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/).
Clips were cut at word-timestamp alignments, loudness-normalized, and
verified by re-transcription before shipping. The remaining phrases use
Microsoft Edge TTS (`fa-IR-DilaraNeural`) as a synthetic fallback.
See `audio/manifest.json` for per-clip provenance.