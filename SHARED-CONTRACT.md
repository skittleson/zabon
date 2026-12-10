# Zabon — SHARED CONTRACT (v1, 2026-12-05)

Voice-only Dari learning app. **No typing inputs anywhere.** The user listens
to Dari (bundled audio + TTS) and taps 👍 Got it / 👎 Need work — no speech
recognition, no recording. All state in localStorage.

## Files (all in this directory, flat)

| File         | Owner        | Role |
|--------------|--------------|------|
| `lessons.js` | thinkingcap  | `window.LESSONS` data — EXACT content below, transcribe verbatim |
| `speech.js`  | thinkingcap  | `window.Speech` voice engine (TTS + bundled-audio playback only) |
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
  locale: "fa-AF",          // display locale hint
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

Playback only: bundled-audio MP3s first, browser speech synthesis as fallback.
No recording, no speech recognition, no scoring.

```js
window.Speech = {
  supported: boolean,     // true if speechSynthesis exists
  ttsAvailable: boolean,  // window.speechSynthesis exists

  // Play text aloud via TTS. Pick voice: first voice whose lang starts with
  // any of ttsLocales; else any voice whose lang starts with "fa"; else
  // default voice.
  // opts: { rate?: number (0.5..2, default 0.9), onend?: function }
  // Must cancel any previous speech before starting.
  speak(text, opts) -> void,

  stopSpeaking() -> void,

  // Play the audio for a lesson item. Bundled MP3 from audio/<id>.mp3 first
  // (per audio/manifest.json); on playback failure fall back to TTS.
  playItem(item, opts) -> void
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
  completedLessons: { [lessonId]: true },
  itemProgress: {                // per-item record
    [itemId]: { grade: "good" | "bad", tries: number } | "skipped"
  }
}
```

Rules:
- +10 XP only for 👍 "Got it" (grade "good"); 👎 "Need work" gives 0 XP.
  XP is awarded at tap time, not only on completion.
- `itemProgress[itemId]` keeps the BEST grade and a tries count: once an item
  is "good" it stays "good" ("Need work" never demotes it). "skipped" only
  applies while the item has no graded record — skipping never overwrites a
  graded entry.
- 👎 "Need work" re-presents the word ~2 cards later in the same lesson, at
  most twice extra.
- On lesson completion: if `lastPlayed` is not today -> streak = (lastPlayed is
  yesterday ? streak + 1 : 1), set `lastPlayed` to today. If already played
  today, leave streak unchanged.
- Theme toggles persist separately under `zabon.theme`.

## UI screens & flow (app.js / index.html)

1. **Home** (`#screen-home`): app title "زبان — Zabon", stats row (XP, day
    streak, ✓ completed count), a Profile button, then one card per lesson:
    level badge, title, dariTitle, description, completion checkmark if done, or
    a "graded/total" chip (e.g. "2/6") while partially done (counts only
    thumbs-graded items; "skipped" alone doesn't count).
    Clicking a card starts the lesson.
2. **Lesson** (`#screen-lesson`): top bar = ✕ back (confirm-free, abandons
    attempt), progress bar (item index / total). The prompt card shows the item
    — Dari (dir="rtl"), romanization, english — and audio auto-plays
    (`Speech.playItem`: bundled MP3 first, TTS fallback). Buttons: 🔊 Listen
    (replay), 👍 **Got it** (+10 XP), 👎 **Need work** (0 XP, word re-presented
    ~2 cards later, max twice), **Skip** (no feedback, no XP, records "skipped"
    only if not already graded; the item re-queues at the END — the lesson
    completes only once every item has been thumbs-graded at least once). Tapping
    a thumb reveals the feedback card and a **Continue** button advances.
3. **Profile** (`#screen-profile`): XP, day streak, lessons completed, per-item
    breakdown (Mastered / Need work / Skipped / Not tried), and a
    "Reset all progress" button with confirmation (clears `zabon.v1`).
4. **Complete** (`#screen-complete`): "Lesson complete!" XP earned this lesson,
    streak, buttons: Back to lessons. Mark lesson completed.

All screens are `<section>`s toggled with a `.active` class; only one visible.
`aria-live="polite"` on the feedback region. RTL (`dir="rtl"`) on Dari text only.
Duolingo-like: green #58CC02 primary, white cards, rounded 16px, big tap targets,
mobile-first, system font stack. Dari text ≥ 2rem, roman muted, english smaller.
No `<input>`, `<textarea>`, or keyboard entry anywhere.

## Non-goals
No backend, no accounts, no audio recording storage, no typing exercises,
no build step, no frameworks, no npm.