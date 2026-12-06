/* Zabon — flow, game logic, persistence. Depends on window.LESSONS /
 * window.APP_META (lessons.js) and window.Speech (speech.js). */

(function () {
  "use strict";

  var STORAGE_KEY = "zabon.v1";
  var MAX_HEARTS = 3;

  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    localStorage.setItem("zabon.theme", t);
    var b = document.getElementById("btn-theme");
    if (b) {
      b.classList.toggle("theme-light", t === "light");
      b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
  }

  // ---------------- persistence ----------------

  function defaultState() {
    return {
      xp: 0,
      streak: 0,
      lastPlayed: null,
      completedLessons: {},
      itemProgress: {}
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      var base = defaultState();
      base.xp = typeof parsed.xp === "number" ? parsed.xp : 0;
      base.streak = typeof parsed.streak === "number" ? parsed.streak : 0;
      base.lastPlayed = typeof parsed.lastPlayed === "string" ? parsed.lastPlayed : null;
      base.completedLessons =
        parsed.completedLessons && typeof parsed.completedLessons === "object"
          ? parsed.completedLessons
          : {};
      base.itemProgress =
        parsed.itemProgress && typeof parsed.itemProgress === "object"
          ? parsed.itemProgress
          : {};
      return base;
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* storage unavailable — keep playing in memory */
    }
  }

  function todayStr() {
    var d = new Date();
    var m = String(d.getMonth() + 1);
    var y = String(d.getFullYear());
    var day = String(d.getDate());
    if (m.length < 2) m = "0" + m;
    if (day.length < 2) day = "0" + day;
    return y + "-" + m + "-" + day;
  }

  function yesterdayStr() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    var m = String(d.getMonth() + 1);
    var y = String(d.getFullYear());
    var day = String(d.getDate());
    if (m.length < 2) m = "0" + m;
    if (day.length < 2) day = "0" + day;
    return y + "-" + m + "-" + day;
  }

  function awardXp(grade) {
    var state = loadState();
    if (grade === "good") state.xp += 10;
    else if (grade === "ok") state.xp += 5;
    if (attempt && (grade === "good" || grade === "ok")) {
      var itemId = attempt.lesson.items[attempt.index].id;
      state.itemProgress[itemId] = grade;
    }
    saveState(state);
  }

  function markLessonCompleted(lessonId) {
    var state = loadState();
    state.completedLessons[lessonId] = true;
    var today = todayStr();
    if (state.lastPlayed !== today) {
      state.streak = state.lastPlayed === yesterdayStr() ? state.streak + 1 : 1;
      state.lastPlayed = today;
    }
    saveState(state);
  }

  function markSkipped(itemId) {
    var state = loadState();
    state.itemProgress[itemId] = "skipped";
    saveState(state);
  }

  function completedCount() {
    return Object.keys(loadState().completedLessons).length;
  }

  // ---------------- element shortcuts ----------------

  function $(id) {
    return document.getElementById(id);
  }

  var screens = {
    home: $("screen-home"),
    lesson: $("screen-lesson"),
    complete: $("screen-complete")
  };

  function showScreen(name) {
    Object.keys(screens).forEach(function (key) {
      screens[key].classList.toggle("active", key === name);
    });
    Speech.stopSpeaking();
    window.scrollTo(0, 0);
  }

  // ---------------- speech capability ----------------

  var sttOk = !!(window.Speech && window.Speech.sttAvailable);
  var supported = !!(window.Speech && window.Speech.supported);

  function renderBanners() {
    var host = $("banners");
    host.innerHTML = "";
    if (!supported) {
      var b = document.createElement("div");
      b.className = "banner banner-error";
      b.textContent =
        "This browser doesn't support speech. Lessons run in listen-only mode: listen and repeat along.";
      host.appendChild(b);
    } else if (!sttOk) {
      var w = document.createElement("div");
      w.className = "banner banner-warn";
      w.textContent =
        "Mic recognition isn't supported in this browser. Lessons switch to listen-and-repeat mode.";
      host.appendChild(w);
    }
  }

  // ---------------- home screen ----------------

  function renderStats() {
    var state = loadState();
    $("stat-xp").textContent = String(state.xp);
    $("stat-streak").textContent = String(state.streak);
    $("stat-done").textContent = String(completedCount());
  }

  function renderLessonCards() {
    var list = $("lesson-list");
    list.innerHTML = "";
    var state = loadState();
    (window.LESSONS || []).forEach(function (lesson) {
      var card = document.createElement("div");
      card.className = "lesson-card";
      card.setAttribute("role", "button");
      card.tabIndex = 0;

      var badge = document.createElement("div");
      badge.className = "lesson-badge";
      badge.textContent = "L" + lesson.level;

      var body = document.createElement("div");
      body.className = "lesson-card-body";

      var titleRow = document.createElement("div");
      titleRow.className = "lesson-card-title";
      var titleText = document.createElement("span");
      titleText.textContent = lesson.title;
      var dariTitle = document.createElement("span");
      dariTitle.className = "lesson-card-dari";
      dariTitle.setAttribute("dir", "rtl");
      dariTitle.setAttribute("lang", "fa");
      dariTitle.textContent = lesson.dariTitle;
      titleRow.appendChild(titleText);
      titleRow.appendChild(dariTitle);

      var desc = document.createElement("div");
      desc.className = "lesson-card-desc";
      desc.textContent = lesson.description;

      body.appendChild(titleRow);
      body.appendChild(desc);
      card.appendChild(badge);
      card.appendChild(body);

      if (state.completedLessons[lesson.id]) {
        var check = document.createElement("div");
        check.className = "lesson-check";
        check.innerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
        check.setAttribute("aria-label", "Completed");
        card.appendChild(check);
      }

      card.addEventListener("click", function () {
        startLesson(lesson);
      });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
          e.preventDefault();
          startLesson(lesson);
        }
      });
      list.appendChild(card);
    });
  }

  function goHome() {
    renderStats();
    renderLessonCards();
    showScreen("home");
  }

  // ---------------- lesson attempt state ----------------

  var attempt = null; // { lesson, index, hearts, xpEarned }
  var recordState = { recording: false, url: null, audio: null };

  function canRecord() { return !!(window.Speech && window.Speech.recordSupported); }

  function resetRecording() {
    recordState.recording = false;
    if (recordState.url) { URL.revokeObjectURL(recordState.url); recordState.url = null; }
    if (recordState.audio) { try { recordState.audio.pause(); } catch (e) {} recordState.audio = null; }
    $("btn-selfgrade").hidden = true;
    $("btn-play-rec").hidden = true;
    setSpeakLabel("Speak");
    $("btn-speak").classList.remove("listening");
  }

  function setHeartsDisplay() {
    $("hearts-count").textContent = "×" + attempt.hearts;
  }

  function setProgress() {
    var total = attempt.lesson.items.length;
    var done = attempt.index;
    var pct = Math.round((done / total) * 100);
    $("progress-fill").style.transform = "scaleX(" + pct / 100 + ")";
    var bar = document.querySelector(".progress");
    bar.setAttribute("aria-valuenow", String(pct));
    $("progress-label").textContent = "Item " + Math.min(done + 1, total) + " of " + total;
  }

  function showPrompt() {
    $("item-view").hidden = false;
    $("prompt-card").hidden = false;
    $("fail-view").hidden = true;
    $("feedback").hidden = true;
    $("listen-error").hidden = true;
    $("btn-listen").disabled = false;
    $("btn-listen-again").hidden = true;
    var speakBtn = $("btn-speak");
    speakBtn.hidden = !supported;
    speakBtn.disabled = false;
    speakBtn.classList.remove("listening");
    if (!sttOk) speakBtn.innerHTML = 'I said it <svg class="icon-inline" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    else speakBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/></svg>Speak';
    setProgress();
    var item = attempt.lesson.items[attempt.index];
    $("prompt-word").textContent = item.dari;
    $("prompt-english").textContent = item.english || "";
    $("prompt-roman").textContent = item.roman || "";
    $("prompt-roman").hidden = true;
    var romanBtn = $("btn-roman");
    romanBtn.textContent = "Show phonetics";
    romanBtn.setAttribute("aria-pressed", "false");
    resetRecording();
    $("record-error").hidden = true;
    // (recording is now offered through the Speak button itself)
    if (supported) {
      // Auto-play TTS once on item start (no-op when TTS unavailable).
      window.Speech.playItem(item);
    }
  }

  function startLesson(lesson) {
    attempt = {
      lesson: lesson,
      index: 0,
      hearts: MAX_HEARTS,
      xpEarned: 0
    };
    setHeartsDisplay();
    showPrompt();
    showScreen("lesson");
  }

  function finishLesson() {
    markLessonCompleted(attempt.lesson.id);
    var state = loadState();
    $("complete-xp").textContent =
      "+" + attempt.xpEarned + " XP this lesson · " + state.xp + " XP total";
    $("complete-streak").textContent = state.streak + "-day streak";
    attempt = null;
    showScreen("complete");
  }

  // ---------------- grading & feedback ----------------

  var GRADE_BANNERS = {
    good: { text: "آفرین!", cls: "grade-good" },
    ok: { text: "نزدیک بود. Almost!", cls: "grade-ok" },
    bad: { text: "دوباره. Try to hear it again.", cls: "grade-bad" }
  };

  function handleResult(grade) {
    var item = attempt.lesson.items[attempt.index];

    // XP is awarded per item at grade time.
    if (grade !== "bad") {
      awardXp(grade);
      if (grade === "good") attempt.xpEarned += 10;
      else if (grade === "ok") attempt.xpEarned += 5;
    }

    // Reveal feedback panel.
    $("prompt-card").hidden = true;
    $("feedback").hidden = false;
    var banner = $("grade-banner");
    var info = GRADE_BANNERS[grade];
    banner.textContent = info.text;
    banner.className = "grade-banner " + info.cls;
    $("fb-dari").textContent = item.dari;
    $("fb-roman").textContent = item.roman;
    $("fb-english").textContent = item.english;
    $("btn-listen-again").hidden = grade !== "bad";
    $("btn-continue").focus();

    if (grade === "bad") {
      attempt.hearts -= 1;
      setHeartsDisplay();
      if (attempt.hearts <= 0) {
        showFailScreen();
        return;
      }
    }
  }

  function showFailScreen() {
    $("item-view").hidden = true;
    $("fail-view").hidden = false;
    $("btn-retry").focus();
  }

  function advance() {
    attempt.index += 1;
    if (attempt.index >= attempt.lesson.items.length) {
      finishLesson();
    } else {
      showPrompt();
    }
  }

  // ---------------- listening errors ----------------

  function listenErrorMessage(code) {
    switch (code) {
      case "not-allowed":
        return "Microphone access was blocked. Allow the mic in your browser settings, then try again.";
      case "no-speech":
        return canRecord()
          ? "Didn't hear anything. Tap Record to hear your own voice and mark it done."
          : "Didn't hear anything. Try again.";
      case "audio-capture":
        return "No microphone found. Plug one in or check your audio settings, then try again.";
      case "network":
        return "Network problem reaching the speech service. Check your connection and try again.";
      default:
        return "Something went wrong. Give it another try.";
    }
  }

  function showListenError(message) {
    var el = $("listen-error");
    el.textContent = message;
    el.hidden = false;
  }

  // ---------------- merged speak/record flow ----------------

  function setSpeakLabel(text) {
    var btn = $("btn-speak");
    btn.textContent = text;
  }

  function startRecordingFlow() {
    // Recognition failed and recording is available: capture the user's own
    // voice instead, then let them self-grade after playback.
    var btn = $("btn-speak");
    btn.disabled = false;
    window.Speech.stopSpeaking();
    window.Speech.record().then(function () {
      recordState.recording = true;
      setSpeakLabel("Stop & play");
      btn.classList.add("listening");
    }).catch(function (err) {
      var code = err && err.code ? err.code : "unknown";
      var el = $("record-error");
      if (code === "not-allowed") el.textContent = "Microphone access was blocked. Allow the mic in your browser settings, then try again.";
      else el.textContent = "Recording isn't available on this browser.";
      el.hidden = false;
      setSpeakLabel("Speak");
      btn.classList.remove("listening");
    });
  }

  function stopRecordingFlow() {
    var btn = $("btn-speak");
    window.Speech.stopRecording().then(function (res) {
      recordState.recording = false;
      btn.classList.remove("listening");
      if (res && res.blobURL) {
        recordState.url = res.blobURL;
        $("btn-selfgrade").hidden = false;
        $("btn-play-rec").hidden = false;
        setSpeakLabel("Record again");
      }
    });
  }

  function onSelfGrade() {
    // treat as said-it-yourself: award "ok" (5 XP), same as the no-STT path
    handleResult("ok");
  }

  function onPlayRec() {
    if (!recordState.url) return;
    window.Speech.stopSpeaking();
    if (recordState.audio) { try { recordState.audio.pause(); recordState.audio.currentTime = 0; } catch (e) {} }
    recordState.audio = new Audio(recordState.url);
    recordState.audio.play();
  }

  // ---------------- speak button flow ----------------

  function onSpeak() {
    if (!attempt) return;
    var item = attempt.lesson.items[attempt.index];
    $("listen-error").hidden = true;
    $("record-error").hidden = true;

    // Unsupported browser: listen-only mode, every item auto "ok".
    if (!supported) {
      handleResult("ok");
      return;
    }
    // No mic: "I said it ✓" — auto-grade "ok" without a mic call.
    if (!sttOk) {
      handleResult("ok");
      return;
    }

    // Mid-recording: a tap on the speak button stops the recording.
    if (recordState.recording) {
      stopRecordingFlow();
      return;
    }

    var speakBtn = $("btn-speak");
    speakBtn.disabled = true;
    speakBtn.textContent = "Listening…";
    speakBtn.classList.add("listening");
    window.Speech.stopSpeaking();

    var opts = {};
    if (window.APP_META && window.APP_META.locale) opts.lang = window.APP_META.locale;

    // Warm up the mic for 250ms before listening so the first syllable
    // isn't clipped and the prompt audio has fully stopped.
    var warmup = new Promise(function (r) { setTimeout(r, 250); });
    warmup
      .then(function () { return window.Speech.listen(opts); })
      .then(function (transcript) {
        var result = window.Speech.score(item, transcript);
        handleResult(result.grade);
      })
      .catch(function (err) {
        var code = err && err.code ? err.code : "unknown";
        speakBtn.classList.remove("listening");
        // Recognition couldn't produce a transcript: fall back to recording
        // the user's own voice when that's possible.
        if ((code === "no-speech" || code === "unknown") && canRecord()) {
          startRecordingFlow();
          return;
        }
        speakBtn.disabled = false;
        speakBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/></svg>Speak';
        // "no-speech" must not lose a heart — just prompt to try again.
        showListenError(listenErrorMessage(code));
      });
  }

  // ---------------- wiring ----------------

  function init() {
    renderBanners();
    applyTheme(localStorage.getItem("zabon.theme") || "dark");

    $("btn-theme").addEventListener("click", function () {
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });

    $("btn-listen").addEventListener("click", function () {
      if (!attempt) return;
      var item = attempt.lesson.items[attempt.index];
      window.Speech.playItem(item);
    });

    $("btn-listen-again").addEventListener("click", function () {
      if (!attempt) return;
      var item = attempt.lesson.items[attempt.index];
      window.Speech.playItem(item);
    });

    $("btn-speak").addEventListener("click", onSpeak);

    $("btn-roman").addEventListener("click", function () {
      var r = $("prompt-roman");
      var show = r.hidden;
      r.hidden = !show;
      var b = $("btn-roman");
      b.textContent = show ? "Hide phonetics" : "Show phonetics";
      b.setAttribute("aria-pressed", String(show));
    });

    $("btn-skip").addEventListener("click", function () {
      if (!attempt) return;
      var item = attempt.lesson.items[attempt.index];
      markSkipped(item.id);
      advance();
    });
    $("btn-selfgrade").addEventListener("click", onSelfGrade);
    $("btn-play-rec").addEventListener("click", onPlayRec);
    $("btn-continue").addEventListener("click", function () {
      if (attempt) advance();
    });

    $("btn-back").addEventListener("click", goHome);
    $("btn-retry").addEventListener("click", function () {
      if (attempt) startLesson(attempt.lesson); // hearts reset to 3, XP kept
    });
    $("btn-fail-home").addEventListener("click", goHome);
    $("btn-home").addEventListener("click", goHome);

    goHome();
  }

  init();
})();