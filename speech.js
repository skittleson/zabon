window.Speech = (function () {
  var synth = (typeof window !== "undefined" && window.speechSynthesis) ? window.speechSynthesis : null;
  var SR = (typeof window !== "undefined") ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
  var voices = [];
  function cacheVoices() { try { if (synth) voices = synth.getVoices() || []; } catch (e) { voices = []; } }
  if (synth) {
    cacheVoices();
    try { synth.addEventListener("voiceschanged", cacheVoices); } catch (e) { try { synth.onvoiceschanged = cacheVoices; } catch (_) {} }
  }
  var ttsLocales = (typeof window !== "undefined" && window.APP_META && window.APP_META.ttsLocales) || ["fa-AF", "fa-IR"];

  function mapChar(ch) {
    var map = { "š": "s", "ḥ": "h", "ṣ": "s", "ṭ": "t", "ẓ": "z", "ġ": "g", "č": "ch", "ŋ": "n", "ʿ": "", "'": "" };
    if (map[ch] !== undefined) return map[ch];
    if (ch === "\u064A") return "\u06CC";
    if (ch === "\u0643") return "\u06A9";
    if (ch === "\u0629") return "\u0647";
    if (ch >= "۰" && ch <= "۹") return String(ch.charCodeAt(0) - 0x06F0);
    if (ch >= "٠" && ch <= "٩") return String(ch.charCodeAt(0) - 0x0660);
    if (ch === "\u200C" || ch === "\u0640") return "";
    return ch;
  }
  function normalize(text) {
    if (!text) return "";
    var s = String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    s = s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
    var out = "";
    for (var i = 0; i < s.length; i++) out += mapChar(s[i]);
    s = out;
    s = s.replace(/[^\p{L}\p{N}\s]/gu, " ");
    s = s.toLowerCase().replace(/\s+/g, " ").trim();
    return s;
  }
  function overlap(tokens, s) {
    if (!tokens.length) return 0;
    var m = 0;
    for (var i = 0; i < tokens.length; i++) if (s.indexOf(tokens[i]) !== -1) m++;
    return m / tokens.length;
  }
  function score(item, said) {
    if (!said || !String(said).trim()) return { ratio: 0, grade: "bad" };
    var saidNorm = normalize(said);
    if (!saidNorm) return { ratio: 0, grade: "bad" };
    var targetDari = normalize(item.dari || "");
    var targetRoman = normalize(item.roman || "");
    if (saidNorm === targetDari || saidNorm === targetRoman) return { ratio: 1, grade: "good" };
    var ratioDari = overlap(targetDari.split(/\s+/).filter(Boolean), saidNorm);
    var ratioRoman = overlap(targetRoman.split(/\s+/).filter(Boolean), saidNorm);
    var ratio = Math.max(ratioDari, ratioRoman);
    ratio = Math.round(ratio * 100) / 100;
    var grade = ratio >= 0.8 ? "good" : ratio >= 0.5 ? "ok" : "bad";
    return { ratio: ratio, grade: grade };
  }
  function pickVoice() {
    if (!voices.length) return null;
    var i, j;
    for (i = 0; i < ttsLocales.length; i++) {
      for (j = 0; j < voices.length; j++) {
        if (voices[j] && voices[j].lang && voices[j].lang.indexOf(ttsLocales[i]) === 0) return voices[j];
      }
    }
    for (j = 0; j < voices.length; j++) {
      if (voices[j] && voices[j].lang && voices[j].lang.indexOf("fa") === 0) return voices[j];
    }
    return null;
  }
  function speak(text, opts) {
    if (!synth || !text) return;
    opts = opts || {};
    try { synth.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(text);
    var v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = (window.APP_META && window.APP_META.locale) || "fa-AF"; }
    u.rate = (opts.rate >= 0.5 && opts.rate <= 2) ? opts.rate : 0.9;
    if (typeof opts.onend === "function") u.onend = opts.onend;
    synth.speak(u);
  }
  var audioCache = {};   // itemId -> HTMLAudioElement (created lazily)
  var lastAudio = null;  // currently playing element, for stopSpeaking()

  function stopSpeaking() {
    if (synth) { try { synth.cancel(); } catch (e) {} }
    if (lastAudio) { try { lastAudio.pause(); lastAudio.currentTime = 0; } catch (e) {} lastAudio = null; }
  }
  function playItem(item, opts) {
    opts = opts || {};
    // Prefer the bundled pre-generated audio; fall back to speechSynthesis.
    if (item && item.id) {
      var src = "audio/" + item.id + ".mp3";
      var el = audioCache[item.id];
      if (!el) {
        el = new window.Audio(src);
        el.preload = "auto";
        audioCache[item.id] = el;
      }
      stopSpeaking();            // stop any in-flight speechSynthesis + audio
      lastAudio = el;
      el.currentTime = 0;
      var p = el.play();
      if (p && typeof p.catch === "function") {
        // Autoplay/network failure -> fall back to TTS (which may also be silent, but try).
        p.catch(function () { speak(item.dari, opts); });
      }
      return;
    }
    speak((item && item.dari) || "", opts);
  }
  function listen(opts) {
    opts = opts || {};
    var langs = (opts.langs && opts.langs.length) ? opts.langs.slice() : [opts.lang || "fa-AF", "fa-IR", "fa"];
    var baseTimeout = typeof opts.timeoutMs === "number" ? opts.timeoutMs : 12000;
    return new Promise(function (resolve, reject) {
      var SRImpl = (typeof window !== "undefined") ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
      if (!SRImpl) { var e = new Error("Speech recognition unavailable"); e.code = "unsupported"; reject(e); return; }
      var idx = 0;
      function attempt(l) {
        if (idx >= langs.length) return;
        var settled = false, got = false, timer = null;
        var rec;
        try { rec = new SRImpl(); } catch (e) { var er = new Error("unsupported"); er.code = "unsupported"; reject(er); return; }
        rec.lang = l; rec.continuous = false; rec.interimResults = false; rec.maxAlternatives = 1;
        function clearT() { if (timer) { clearTimeout(timer); timer = null; } }
        function settle(code, err) {
          if (settled) return;
          settled = true;
          clearT();
          err = err || new Error("error");
          err.code = code;
          reject(err);
        }
        function moveNext(code) {
          if (settled) return;
          settled = true;
          clearT();
          idx++;
          if (idx < langs.length) { attempt(langs[idx]); return; }
          var e = new Error(code || "no-speech"); e.code = code || "no-speech"; reject(e);
        }
        var attemptTimeout = (idx === 0) ? baseTimeout : Math.min(baseTimeout, 4000);
        timer = setTimeout(function () { moveNext("no-speech"); }, attemptTimeout);
        rec.onresult = function (ev) {
          if (settled) return;
          var t = "";
          try { t = ev.results[0][0].transcript; } catch (e) {}
          settled = true; got = true; clearT();
          resolve(String(t).trim());
        };
        rec.onerror = function (ev) {
          if (settled) return;
          var m = ev && ev.error;
          if (m === "no-speech" || m === "aborted") { moveNext(m); return; }
          if (m === "not-allowed" || m === "audio-capture" || m === "network" || m === "unsupported") { settle(m, new Error(m)); return; }
          settle("unknown", new Error(m || "error"));
        };
        rec.onend = function () {
          if (settled || got) return;
          moveNext("no-speech");
        };
        try { rec.start(); } catch (e) { settle("unsupported", e); }
      }
      attempt(langs[0]);
    });
  }
  var mediaRecorder = null, recChunks = [], recStream = null;
  function recordSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  }
  function record() {
    return new Promise(function (resolve, reject) {
      if (!recordSupported()) { var e = new Error("Recording unavailable"); e.code = "unsupported"; reject(e); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        try {
          mediaRecorder = new MediaRecorder(stream);
          recChunks = []; recStream = stream;
          mediaRecorder.ondataavailable = function (ev) { if (ev.data && ev.data.size) recChunks.push(ev.data); };
          mediaRecorder.start();
          resolve({ stream: stream, recorder: mediaRecorder });
        } catch (err) { stream.getTracks().forEach(function (t) { t.stop(); }); err.code = "unsupported"; reject(err); }
      }).catch(function (err) {
        // DOMException.code is non-writable in Chromium, so wrap in a new
        // Error carrying the string code the caller branches on.
        var name = err && err.name;
        var code = (name === "NotAllowedError") ? "not-allowed"
                 : (name === "NotFoundError" || name === "OverconstrainedError") ? "audio-capture"
                 : "unknown";
        var wrapped = new Error((err && err.message) || "Recording failed");
        wrapped.code = code;
        wrapped.name = name || "Error";
        reject(wrapped);
      });
    });
  }
  function stopRecording() {
    return new Promise(function (resolve) {
      if (!mediaRecorder || mediaRecorder.state === "inactive") { resolve(null); return; }
      var mr = mediaRecorder;
      mr.onstop = function () {
        var blob = new Blob(recChunks, { type: mr.mimeType || "audio/webm" });
        var blobURL = URL.createObjectURL(blob);
        if (recStream) { recStream.getTracks().forEach(function (t) { t.stop(); }); recStream = null; }
        mediaRecorder = null; recChunks = [];
        resolve({ blobURL: blobURL, durationMs: 0 });
      };
      try { mr.stop(); } catch (e) { resolve(null); }
    });
  }
  return {
    supported: !!(synth || SR),
    ttsAvailable: !!synth,
    sttAvailable: !!SR,
    speak: speak,
    playItem: playItem,
    stopSpeaking: stopSpeaking,
    listen: listen,
    score: score,
    normalize: normalize,
    record: record,
    stopRecording: stopRecording,
    recordSupported: recordSupported
  };
})();
