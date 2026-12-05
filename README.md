# زبان — Zabon

A **voice-only** Dari language-learning app, in the style of Duolingo — but with
no typing at all. You listen to a phrase spoken in Dari, repeat it out loud, and
the app grades your pronunciation.

## How it works

1. Pick a lesson (greetings, politeness, introductions, numbers, family, food).
2. The app speaks a phrase in Dari (browser text-to-speech, `fa-AF`/`fa-IR`).
3. Tap **Speak** and say the phrase back — speech recognition grades it.
4. Earn XP (+10 exact, +5 close), keep your daily streak, and mind your 3 hearts.

Everything runs in the browser: the Web Speech API for voice, `localStorage` for
progress. No backend, no accounts, no build step, no frameworks.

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
| Introduce yourself | معرفی خود | 2 |
| Numbers & yes/no | اعداد | 2 |
| Family | خانواده | 3 |
| Food & drink | غذا و نوشیدنی | 3 |

## Files

| File | Role |
|---|---|
| `index.html` | Three screens: home, lesson, complete |
| `styles.css` | Duolingo-like mobile-first styling |
| `app.js` | Lesson flow, XP / streak / hearts, persistence |
| `lessons.js` | Lesson content (`window.LESSONS`) |
| `speech.js` | TTS + speech recognition + scoring (`window.Speech`) |
| `SHARED-CONTRACT.md` | The interface contract the modules were built against |