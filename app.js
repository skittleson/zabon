/* Zabon — flow, game logic, persistence. Depends on window.LESSONS /
 * window.APP_META (lessons.js) and window.Speech (speech.js). */

(function () {
  "use strict";

  var STORAGE_KEY = "zabon.v1";

  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    localStorage.setItem("zabon.theme", t);
    var b = document.getElementById("btn-theme");
    if (b) {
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
    if (typeof state.itemProgress[itemId] !== "object") {
      state.itemProgress[itemId] = "skipped";
    }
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
      } else {
        var graded = 0;
        lesson.items.forEach(function (it) {
          if (typeof state.itemProgress[it.id] === "object") graded++;
        });
        if (graded > 0) {
          var prog = document.createElement("div");
          prog.className = "lesson-progress";
          prog.textContent = graded + "/" + lesson.items.length;
          prog.setAttribute("aria-label", "In progress — " + graded + " of " + lesson.items.length + " graded");
          card.appendChild(prog);
        }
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
    var good = 0, bad = 0, skipped = 0, untouched = 0;
    items.forEach(function (it) {
      var p = state.itemProgress[it.id];
      if (p === "skipped") skipped++;
      else if (p && typeof p === "object") {
        if (p.grade === "good") good++;
        else if (p.grade === "bad") bad++;
        else untouched++;
      } else untouched++;
    });
    var host = $("profile-breakdown");
    host.innerHTML = "";
    var rows = [
      ["Mastered", good],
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

  var attempt = null; // { lesson, queue, seen, requeues, seenCount }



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
    attempt.locked = false;
    $("item-view").hidden = false;
    $("prompt-card").hidden = false;
    $("feedback").hidden = true;
    $("btn-listen").disabled = false;
    attempt.seenCount += 1;
    attempt.seen[attempt.queue[0].id] = true;
    setProgress();
    var item = attempt.queue[0];
    $("prompt-word").textContent = item.dari;
    $("prompt-english").textContent = item.english || "";
    $("prompt-roman").textContent = item.roman || "";
    $("prompt-roman").hidden = false;
    // Auto-play TTS once on item start (no-op when TTS unavailable).
    if (window.Speech && window.Speech.playItem) window.Speech.playItem(item);
  }

  function startLesson(lesson) {
    attempt = {
      lesson: lesson,
      queue: lesson.items.slice(),
      seen: {},
      requeues: {},
      seenCount: 0
    };
    showPrompt();
    showScreen("lesson");
  }



  function finishLesson() {
    markLessonCompleted(attempt.lesson.id);
    var state = loadState();
    $("complete-xp").textContent = state.xp + " XP total";
    $("complete-streak").textContent = state.streak + "-day streak";
    attempt = null;
    showScreen("complete");
  }


  // ---------------- marking & feedback ----------------



  function markItem(grade) {
    if (attempt.locked) return;
    attempt.locked = true;
    var item = attempt.queue[0];
    attempt.pendingGrade = grade;
    // XP: thumbs up only
    if (grade === "good") {
      var s = loadState();
      s.xp += 10;
      saveState(s);
    }
    // Record best grade + tries
    var pstate = loadState();
    var prev = pstate.itemProgress[item.id];
    var tries = (prev && typeof prev === "object" ? prev.tries : 0) + 1;
    var best = prev && typeof prev === "object" && prev.grade === "good" ? "good" : grade;
    pstate.itemProgress[item.id] = { grade: best, tries: tries };
    saveState(pstate);
    // Reveal feedback card
    $("prompt-card").hidden = true;
    $("feedback").hidden = false;
    $("fb-dari").textContent = item.dari;
    $("fb-roman").textContent = item.roman;
    $("fb-english").textContent = item.english;
    $("btn-continue").focus();
  }

  function advance() {
    var item = attempt.queue[0];
    attempt.queue.shift();
    if (attempt.pendingGrade === "bad" && (attempt.requeues[item.id] || 0) < 2) {
      attempt.requeues[item.id] = (attempt.requeues[item.id] || 0) + 1;
      var pos = Math.min(attempt.queue.length, 2);
      attempt.queue.splice(pos, 0, item);
    } else if (attempt.pendingGrade === "skip") {
      attempt.queue.push(item);
    }
    attempt.pendingGrade = null;
    if (attempt.queue.length === 0) {
      finishLesson();
    } else {
      showPrompt();
    }
  }




  // ---------------- wiring ----------------

  function init() {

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


    $("btn-thumb-up").addEventListener("click", function () { if (attempt) markItem("good"); });
    $("btn-thumb-down").addEventListener("click", function () { if (attempt) markItem("bad"); });

    $("btn-skip").addEventListener("click", function () {
      if (!attempt) return;
      var item = attempt.queue[0];
      markSkipped(item.id);
      attempt.pendingGrade = "skip";
      advance();
    });
    $("btn-continue").addEventListener("click", function () {
      if (attempt) advance();
    });

    $("btn-back").addEventListener("click", goHome);
    $("btn-home").addEventListener("click", goHome);

    goHome();
    setupPWA();
  }

  // ---------------- PWA: service worker + install prompt ----------------
  function setupPWA() {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").catch(function () {});
      });
    }
    var btn = $("btn-install");
    var deferred = null;
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferred = e;
      if (btn) btn.hidden = false;
    });
    window.addEventListener("appinstalled", function () {
      deferred = null;
      if (btn) btn.hidden = true;
    });
    if (btn) {
      btn.addEventListener("click", function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.then(function () {
          deferred = null;
          btn.hidden = true;
        });
      });
    }
  }

  init();
})();