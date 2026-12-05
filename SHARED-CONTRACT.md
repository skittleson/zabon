# Zabon — SHARED CONTRACT (v1, 2026-12-05)

Voice-only Dari learning app. **No typing inputs anywhere.** The user listens
to Dari (TTS) and speaks it back (speech recognition). All state in localStorage.

## Files (all in this directory, flat)

| File         | Owner        | Role |
|--------------|--------------|------|
| `lessons.js` | thinkingcap  | `window.LESSONS` data — EXACT content below, transcribe verbatim |
| `speech.js`  | thinkingcap  | `window.Speech` voice engine (TTS + STT + scoring) |
| `index.html` | caveling     | markup for 3 screens |
| `styles.css` | caveling     | Duolingo-like styling |
| `app.js`     | caveling     | flow, game logic, persistence |

`index.html` MUST load scripts in this order:

```html
<script src="lessons.js"></script>
<script src="speech.js"></script>
<script src="app.js"></script>
```

## window.APP_META

```js
window.APP_META = {
  name: "زبان — Zabon",
  language: "Dari",
  locale: "fa-AF",          // speech recognition language
  ttsLocales: ["fa-AF", "fa-IR"], // TTS voice preference order
  version: 1
};
```

## window.LESSONS (transcribe EXACTLY — do not invent or edit Dari text)

```js
window.LESSONS = [
  {
    id: "greetings", title: "Greetings", dariTitle: "سلام و احوال",
    level: 1, description: "Say hello and goodbye in Dari",
    items: [
      { id: "g1", dari: "سلام", roman: "salām", english: "Hello" },
      { id: "g2", dari: "صبح بخیر", roman: "subḥ bakhēr", english: "Good morning" },
      { id: "g3", dari: "شب بخیر", roman: "šab bakhēr", english: "Good night" },
      { id: "g4", dari: "خداحافظ", roman: "xodā ḥāfez", english: "Goodbye" },
      { id: "g5", dari: "خوش آمدید", roman: "xuš āmadīd", english: "Welcome" },
      { id: "g6", dari: "السلام علیکم", roman: "assalāmu ʿalaykum", english: "Peace be upon you (formal hello)" }
    ]
  },
  {
    id: "polite", title: "Be polite", dariTitle: "ادب",
    level: 1, description: "Please, thanks, and okay",
    items: [
      { id: "p1", dari: "ممنون", roman: "mamnun", english: "Thank you" },
      { id: "p2", dari: "خواهش می‌کنم", roman: "xāheš mikonam", english: "You're welcome" },
      { id: "p3", dari: "لطفاً", roman: "lotfan", english: "Please" },
      { id: "p4", dari: "ببخشید", roman: "bebakhshid", english: "Excuse me / I'm sorry" },
      { id: "p5", dari: "چشم", roman: "chashm", english: "Okay, I will do it" },
      { id: "p6", dari: "زنده باشید", roman: "zinda bāšid", english: "Long live you (a warm thanks)" }
    ]
  },
  {
    id: "introduce", title: "Introduce yourself", dariTitle: "معرفی خود",
    level: 2, description: "Your name and where you're from",
    items: [
      { id: "i1", dari: "خوشوقتم", roman: "xušvaqtam", english: "Nice to meet you" },
      { id: "i2", dari: "من افغان هستم", roman: "man Afghān hastam", english: "I am Afghan" },
      { id: "i3", dari: "شما اهل کجا هستید؟", roman: "šomā ahl-e kojā hastīd", english: "Where are you from?" },
      { id: "i4", dari: "من از کابل هستم", roman: "man az Kābul hastam", english: "I am from Kabul" },
      { id: "i5", dari: "اسم شما چیست؟", roman: "ism-e šomā čist", english: "What is your name?" },
      { id: "i6", dari: "من بیست ساله هستم", roman: "man bist sāla hastam", english: "I am twenty years old" }
    ]
  },
  {
    id: "numbers", title: "Numbers & yes/no", dariTitle: "اعداد",
    level: 2, description: "Count to five and answer yes or no",
    items: [
      { id: "n1", dari: "یک", roman: "yak", english: "One" },
      { id: "n2", dari: "دو", roman: "du", english: "Two" },
      { id: "n3", dari: "سه", roman: "se", english: "Three" },
      { id: "n4", dari: "چهار", roman: "chahār", english: "Four" },
      { id: "n5", dari: "پنج", roman: "panš", english: "Five" },
      { id: "n6", dari: "بله", roman: "bale", english: "Yes" },
      { id: "n7", dari: "نه", roman: "na", english: "No" },
      { id: "n8", dari: "خوب", roman: "khōb", english: "Good" }
    ]
  },
  {
    id: "family", title: "Family", dariTitle: "خانواده",
    level: 3, description: "Talk about your family",
    items: [
      { id: "f1", dari: "پدر", roman: "pedar", english: "Father" },
      { id: "f2", dari: "مادر", roman: "mādar", english: "Mother" },
      { id: "f3", dari: "برادر", roman: "barādar", english: "Brother" },
      { id: "f4", dari: "خواهر", roman: "xāhar", english: "Sister" },
      { id: "f5", dari: "بچه", roman: "bacca", english: "Child" },
      { id: "f6", dari: "همسر", roman: "hamsar", english: "Spouse" },
      { id: "f7", dari: "خاندان", roman: "khāndān", english: "Family" },
      { id: "f8", dari: "دختر", roman: "doxter", english: "Daughter" }
    ]
  },
  {
    id: "food", title: "Food & drink", dariTitle: "غذا و نوشیدنی",
    level: 3, description: "Bread, tea, and being hungry",
    items: [
      { id: "e1", dari: "نان", roman: "nān", english: "Bread" },
      { id: "e2", dari: "آب", roman: "āb", english: "Water" },
      { id: "e3", dari: "چای", roman: "chāy", english: "Tea" },
      { id: "e4", dari: "برنجی", roman: "burjānī", english: "Rice (the dish)" },
      { id: "e5", dari: "گوشت", roman: "gušt", english: "Meat" },
      { id: "e6", dari: "میوه", roman: "mēwa", english: "Fruit" },
      { id: "e7", dari: "سیب", roman: "sēb", english: "Apple" },
      { id: "e8", dari: "گرسنه", roman: "gurna", english: "Hungry" },
      { id: "e9", dari: "تشنه", roman: "tišna", english: "Thirsty" },
      { id: "e10", dari: "نوش جان", roman: "nuše jān", english: "Enjoy your meal" }
    ]
  }
];
```

## window.Speech (API — app.js depends on this EXACTLY)

```js
window.Speech = {
  supported: boolean,     // true if speechSynthesis OR recognition exists
  ttsAvailable: boolean,  // window.speechSynthesis exists
  sttAvailable: boolean,  // (webkit)SpeechRecognition exists

  // Play text aloud. Pick voice: first voice whose lang starts with any of
  // ttsLocales; else any voice whose lang starts with "fa"; else default voice.
  // opts: { rate?: number (0.5..2, default 0.9), onend?: function }
  // Must cancel any previous speech before starting.
  speak(text, opts) -> void,

  stopSpeaking() -> void,

  // Record one utterance. Uses SpeechRecognition with:
  //   lang = opts.lang || "fa-AF"; continuous = false; interimResults = false;
  //   maxAlternatives = 1.
  // Resolves with the final transcript string (trimmed).
  // Rejects with Error whose .code is one of:
  //   "not-allowed" (mic permission denied), "no-speech", "audio-capture",
  //   "network", "unsupported", "aborted", "unknown".
  // opts: { lang?: string, timeoutMs?: number (default 8000) }
  listen(opts) -> Promise<string>,

  // Score a spoken attempt against a lesson item.
  // item = { dari, roman } from LESSONS. said = transcript string.
  // Algorithm:
  //   1. norm(s) = NFD-decompose, strip combining marks (\p{Mn} or U+0300-U+036F),
  //      then map: š→s, ḥ→h, ṣ→s, ṭ→t, ẓ→z, ġ→g, č→ch, ŋ→n, ʿ→'', '→'',
  //      Persian/Arabic digits ۰-۹/٠-٩ → 0-9, drop ZWNJ (U+200C), tatweel (U+0640),
  //      punctuation, diacritic-free leftovers; lowercase; collapse whitespace; trim.
  //      NOTE: after NFD+strip, ā→a ī→i ū→u ē→e automatically.
  //   2. targetDari = norm(item.dari), targetRoman = norm(item.roman).
  //      saidNorm = norm(said).
  //   3. exact = (saidNorm === targetDari || saidNorm === targetRoman) -> ratio 1.
  //   4. else token overlap: tokens = targetDari.split(/\s+/) (and also targetRoman
  //      tokens); matched = count of target tokens present in saidNorm as substring
  //      OR word-equal; ratio = matched / max(targetDariTokens, targetRomanTokens)?
  //      NO — keep it simple and deterministic:
  //        ratioDari   = overlap(targetDariTokens,   saidNorm)
  //        ratioRoman  = overlap(targetRomanTokens,  saidNorm)
  //        overlap(tokens, s) = tokens.filter(t => s.includes(t)).length / tokens.length
  //        ratio = Math.max(ratioDari, ratioRoman)
  //   5. grade: ratio >= 0.8 -> "good"; >= 0.5 -> "ok"; else "bad".
  // Returns { ratio: number (0..1, rounded to 2 decimals), grade: "good"|"ok"|"bad" }.
  // Empty/whitespace said -> { ratio: 0, grade: "bad" }.
  score(item, said) -> { ratio, grade },

  normalize(text) -> string  // the norm() described above; exported for testing
};
```

### TTS notes
- Voices load async: listen to `voiceschanged`; cache the list. If `speak()` is
  called before voices load, still create the utterance (default voice) — do not block.
- Set `utter.lang` to the chosen voice's lang, or "fa-AF" if default.

## Persistence — localStorage key `"zabon.v1"`

```js
{
  xp: number,                    // total XP earned
  streak: number,                // consecutive days with >=1 completed lesson
  lastPlayed: "YYYY-MM-DD" | null, // local date of last completion
  completedLessons: { [lessonId]: true }
}
```

Rules:
- +10 XP for each item graded "good", +5 for "ok", +0 for "bad" (XP is awarded
  per item at grade time, not only on completion).
- On lesson completion: if `lastPlayed` is not today -> streak = (lastPlayed is
  yesterday ? streak + 1 : 1), set `lastPlayed` to today. If already played
  today, leave streak unchanged.
- Hearts: 3 per lesson attempt, in-memory only (NOT persisted). 3 "bad" grades
  in one attempt -> lesson failed screen -> retry resets hearts to 3.

## UI screens & flow (app.js / index.html)

1. **Home** (`#screen-home`): app title "زبان — Zabon", stats row (XP, 🔥 streak,
   ✓ completed count), then one card per lesson: level badge, title, dariTitle,
   description, completion checkmark if done. Clicking a card starts the lesson.
   If `!Speech.sttAvailable`: show a banner "Mic recognition isn't supported in
   this browser — lessons switch to listen-and-repeat mode" and Speak buttons
   become "I said it ✓" (auto-grade "ok", no mic call). If `!Speech.supported`:
   red banner, still allow lessons in listen-only mode (every item auto "ok").
2. **Lesson** (`#screen-lesson`): top bar = ✕ back (confirm-free, abandons
   attempt), progress bar (item index / total), hearts (❤️ xN). Item card shows
   NO Dari text before answering — only: a big 🔊 Listen button (replays TTS),
   and a big 🎤 Speak button. On item start, auto-play TTS once.
   Speak flow: button becomes "Listening…" (pulsing), mic records; on result ->
   `Speech.score(item, transcript)` -> feedback panel reveals the item: big Dari
   (dir="rtl"), roman, english, and a grade banner:
   good = "✅ آفرین!" green; ok = "👍 نزدیک بود — almost!" amber;
   bad = "❌ دوباره — try to hear it again" red, then offer "🔊 Listen again".
   Continue button advances. Bad grade: lose a heart; hearts 0 -> fail screen
   ("Hearts gone — retry?") with Retry (restart lesson, hearts 3, XP kept) and
   Home buttons.
3. **Complete** (`#screen-complete`): "Lesson complete!" XP earned this lesson,
   streak, buttons: Back to lessons. Mark lesson completed.

All screens are `<section>`s toggled with a `.active` class; only one visible.
`aria-live="polite"` on the feedback region. RTL (`dir="rtl"`) on Dari text only.
Duolingo-like: green #58CC02 primary, white cards, rounded 16px, big tap targets,
mobile-first, system font stack. Dari text ≥ 2rem, roman muted, english smaller.
No `<input>`, `<textarea>`, or keyboard entry anywhere.

## Non-goals
No backend, no accounts, no audio recording storage, no typing exercises,
no build step, no frameworks, no npm.