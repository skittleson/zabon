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
    complete: $("screen-complete"),
    profile: $("screen-profile")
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

  function renderProfile() {
    var state = loadState();
    $("profile-xp").textContent = String(state.xp);
    $("profile-streak").textContent = String(state.streak);
    $("profile-done").textContent = String(Object.keys(state.completedLessons).length);
    var items = [];
    (window.LESSONS || []).forEach(function (l) { l.items.forEach(function (it) { items.push(it); }); });
    var good = 0, okc = 0, bad = 0, skipped = 0, untouched = 0;
    items.forEach(function (it) {
      var p = state.itemProgress[it.id];
      if (p === "skipped") skipped++;
      else if (p && typeof p === "object") {
        if (p.grade === "good") good++;
        else if (p.grade === "ok") okc++;
        else if (p.grade === "bad") bad++;
        else untouched++;
      } else untouched++;
    });
    var host = $("profile-breakdown");
    host.innerHTML = "";
    var rows = [
      ["Mastered", good],
      ["Close", okc],
      ["Need work", bad],
      ["Skipped", skipped],
      ["Not tried", untouched]
    ];
    rows.forEach(function (r) {
      var row = document.createElement("div");
      row.className = "profile-row";
      var label = document.createElement("span");
      label.className = "profile-row-label";
      label.textContent = r[0];
      var val = document.createElement("span");
      val.className = "profile-row-value";
      val.textContent = String(r[1]);
      row.appendChild(label);
      row.appendChild(val);
      host.appendChild(row);
    });
  }

  function goHome() {
    renderStats();
    renderLessonCards();
    showScreen("home");
  }

  // ---------------- lesson attempt state ----------------

  var attempt = null; // { lesson, queue, seen, hearts, xpEarned, requeues, seenCount }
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
    var total = attempt.seenCount + attempt.queue.length;
    var done = Math.max(0, attempt.seenCount - 1);
    var pct = Math.round((done / total) * 100);
    $("progress-fill").style.transform = "scaleX(" + pct / 100 + ")";
    var bar = document.querySelector(".progress");
    bar.setAttribute("aria-valuenow", String(pct));
    $("progress-label").textContent = "Item " + attempt.seenCount + " of " + total;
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
    attempt.seenCount += 1;
    attempt.seen[attempt.queue[0].id] = true;
    setProgress();
    var item = attempt.queue[0];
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
      queue: lesson.items.slice(),
      seen: {},
      hearts: MAX_HEARTS,
      xpEarned: 0,
      requeues: {},
      seenCount: 0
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
    var item = attempt.queue[0];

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

    // Record best grade + presentation count.
    var pstate = loadState();
    var prev = pstate.itemProgress[item.id];
    var tries = (prev && typeof prev === "object" ? prev.tries : 0) + 1;
    var best = prev && typeof prev === "object" && prev.grade === "good" ? "good"
             : prev && typeof prev === "object" && prev.grade === "ok" && grade !== "bad" ? "ok"
             : grade;
    pstate.itemProgress[item.id] = { grade: best, tries: tries };
    saveState(pstate);

    // Re-queue bad items that have re-queues remaining.
    if (grade === "bad") {
      var rc = attempt.requeues[item.id] || 0;
      if (rc < 2) {
        attempt.requeues[item.id] = rc + 1;
        attempt.queue.shift();
        var pos = Math.min(attempt.queue.length, 2);
        attempt.queue.splice(pos, 0, item);
      }
    }
  }

  function showFailScreen() {
    $("item-view").hidden = true;
    $("fail-view").hidden = false;
    $("btn-retry").focus();
  }

  function advance() {
    attempt.queue.shift();
    if (attempt.queue.length === 0) {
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
    var item = attempt.queue[0];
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

    $("btn-profile").addEventListener("click", function () {
      renderProfile();
      showScreen("profile");
    });
    $("btn-profile-back").addEventListener("click", goHome);
    $("btn-reset-progress").addEventListener("click", function () {
      if (window.confirm("Reset all progress? This clears XP, streak, completed lessons and item history.")) {
        localStorage.removeItem("zabon.v1");
        goHome();
      }
    });

    $("btn-listen").addEventListener("click", function () {
      if (!attempt) return;
      var item = attempt.queue[0];
      window.Speech.playItem(item);
    });

    $("btn-listen-again").addEventListener("click", function () {
      if (!attempt) return;
      var item = attempt.queue[0];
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
      var item = attempt.queue[0];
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