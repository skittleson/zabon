window.Speech = (function () {
  var synth = (typeof window !== "undefined" && window.speechSynthesis) ? window.speechSynthesis : null;
  var voices = [];
  function cacheVoices() { try { if (synth) voices = synth.getVoices() || []; } catch (e) { voices = []; } }
  if (synth) {
    cacheVoices();
    try { synth.addEventListener("voiceschanged", cacheVoices); } catch (e) { try { synth.onvoiceschanged = cacheVoices; } catch (_) {} }
  }
  var ttsLocales = (typeof window !== "undefined" && window.APP_META && window.APP_META.ttsLocales) || ["fa-AF", "fa-IR"];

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
  return {
    supported: !!synth,
    ttsAvailable: !!synth,
    speak: speak,
    playItem: playItem,
    stopSpeaking: stopSpeaking
  };
})();
