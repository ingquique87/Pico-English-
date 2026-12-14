/* Pico English · puente para la app Android (Capacitor).
   Se carga solo dentro de la app, antes del código principal (prepare.mjs lo inserta en www/index.html).
   El visor web de Android no trae voz ni reconocimiento de voz: aquí se imitan
   speechSynthesis / SpeechSynthesisUtterance / SpeechRecognition / navigator.wakeLock
   con los complementos nativos, para que el resto de la app funcione igual que en Chrome. */
(function () {
  'use strict';
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  window.PICO_NATIVE = true;
  var reg = function (n) { try { return C.registerPlugin(n); } catch (e) { return null; } };
  var TTS = reg('TextToSpeech'), REC = reg('SpeechRecognition'), AWAKE = reg('KeepAwake'), LAUNCH = reg('AppLauncher');
  window.PICO_PLUGINS = { TTS: TTS, REC: REC, AWAKE: AWAKE, LAUNCH: LAUNCH, App: reg('App') };
  var later = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fire = function (obj, type, extra) {
    var ev = { type: type, target: obj, utterance: obj };
    if (extra) for (var k in extra) ev[k] = extra[k];
    try { if (typeof obj['on' + type] === 'function') obj['on' + type](ev); } catch (e) { console.error(e); }
    (obj._l[type] || []).slice().forEach(function (f) { try { f(ev); } catch (e) { console.error(e); } });
  };
  var listeners = {
    addEventListener: function (t, f) { (this._l[t] = this._l[t] || []).push(f); },
    removeEventListener: function (t, f) { this._l[t] = (this._l[t] || []).filter(function (x) { return x !== f; }); }
  };

  /* ---------- voz: speechSynthesis ---------- */
  if (TTS) {
    var Utt = function (text) {
      this.text = text == null ? '' : String(text); this.lang = 'en-US'; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null; this._l = {};
    };
    Utt.prototype.addEventListener = listeners.addEventListener;
    Utt.prototype.removeEventListener = listeners.removeEventListener;
    // Voces "virtuales": la app elige por idioma; el idioma se pasa al motor de voz de Android.
    var VOICES = [
      { name: 'English (United States)', lang: 'en-US', localService: true, default: true, voiceURI: 'en-US' },
      { name: 'English (United Kingdom)', lang: 'en-GB', localService: true, default: false, voiceURI: 'en-GB' },
      { name: 'Español (México)', lang: 'es-MX', localService: true, default: false, voiceURI: 'es-MX' }
    ];
    var syn = {
      speaking: false, pending: false, paused: false, onvoiceschanged: null, _l: {}, _q: [], _gen: 0, _cur: null,
      addEventListener: listeners.addEventListener, removeEventListener: listeners.removeEventListener,
      getVoices: function () { return VOICES.slice(); },
      speak: function (u) { if (!u) return; this._q.push(u); this.pending = true; if (!this.speaking) this._run(); },
      cancel: function () {
        this._gen++; this._q = []; this.pending = false; this.speaking = false;
        var c = this._cur; this._cur = null;
        if (c && !c._done) { c._done = true; fire(c, 'error', { error: 'interrupted' }); }
        TTS.stop().catch(function () {});
      },
      pause: function () {}, resume: function () {},
      _say: async function (u) {
        var lang = (u.voice && u.voice.lang) || u.lang || 'en-US';
        var opts = { text: u.text, lang: lang, rate: +u.rate || 1, pitch: +u.pitch || 1, volume: u.volume == null ? 1 : +u.volume, category: 'playback' };
        for (var i = 0; i < 4; i++) {
          try { return await TTS.speak(opts); }
          catch (e) {
            var m = String(e && (e.message || e.code) || e);
            if (/not yet initialized|not available|UNAVAILABLE/i.test(m) && i < 3) { await later(400); continue; }
            if (/unsupported/i.test(m) && opts.lang.indexOf('-') > 0) { opts.lang = opts.lang.split('-')[0]; continue; }
            throw e;
          }
        }
      },
      _run: async function () {
        var g = this._gen; this.speaking = true;
        while (this._q.length && g === this._gen) {
          var u = this._q.shift(); this.pending = this._q.length > 0; this._cur = u; u._done = false;
          fire(u, 'start');
          if (!String(u.text).trim() || +u.volume === 0) { u._done = true; fire(u, 'end'); continue; }
          try { await this._say(u); if (u._done) break; u._done = true; fire(u, 'end'); }
          catch (e) { if (u._done) break; u._done = true; fire(u, 'error', { error: 'synthesis-failed' }); }
        }
        if (g === this._gen) { this.speaking = false; this.pending = false; this._cur = null; }
      }
    };
    try { Object.defineProperty(window, 'speechSynthesis', { value: syn, configurable: true }); } catch (e) { window.speechSynthesis = syn; }
    window.SpeechSynthesisUtterance = Utt;
  }

  /* ---------- reconocimiento de voz: SpeechRecognition ---------- */
  if (REC) {
    var errName = function (e) {
      var m = String(e && (e.message || e.code) || e);
      if (/permission|denied|insufficient/i.test(m)) return 'not-allowed';
      if (/audio recording/i.test(m)) return 'audio-capture';
      if (/no match|no speech/i.test(m)) return 'no-speech';
      if (/busy/i.test(m)) return 'aborted';
      return 'network';
    };
    var Rec = function () { this.lang = 'en-US'; this.interimResults = false; this.maxAlternatives = 1; this.continuous = false; this._l = {}; this._on = false; this._ab = false; };
    Rec.prototype.addEventListener = listeners.addEventListener;
    Rec.prototype.removeEventListener = listeners.removeEventListener;
    Rec.prototype._end = function () { if (!this._on) return; this._on = false; fire(this, 'end'); };
    Rec.prototype.start = function () {
      var self = this; if (self._on) return; self._on = true; self._ab = false;
      (async function () {
        try {
          var p = await REC.checkPermissions();
          if (p.speechRecognition !== 'granted') p = await REC.requestPermissions();
          if (p.speechRecognition !== 'granted') { if (!self._ab) fire(self, 'error', { error: 'not-allowed' }); return self._end(); }
          var av = await REC.available();
          if (!av || !av.available) { if (!self._ab) fire(self, 'error', { error: 'service-not-allowed' }); return self._end(); }
          if (self._ab) return;
          fire(self, 'start'); fire(self, 'audiostart');
          var r = await REC.start({ language: self.lang || 'en-US', maxResults: Math.max(1, self.maxAlternatives | 0), partialResults: false, popup: false });
          if (self._ab) return;
          var m = (r && r.matches) || [];
          if (m.length) {
            var alts = m.map(function (t, i) { return { transcript: t, confidence: i ? 0.5 : 0.9 }; });
            alts.isFinal = true; alts.item = function (i) { return alts[i]; };
            var results = [alts]; results.item = function (i) { return results[i]; };
            fire(self, 'result', { results: results, resultIndex: 0 });
          } else fire(self, 'error', { error: 'no-speech' });
        } catch (e) { if (!self._ab) fire(self, 'error', { error: errName(e) }); }
        self._end();
      })();
    };
    Rec.prototype.stop = function () { REC.stop().catch(function () {}); };
    Rec.prototype.abort = function () {
      if (!this._on) return; this._ab = true; REC.stop().catch(function () {});
      fire(this, 'error', { error: 'aborted' }); this._end();
    };
    window.SpeechRecognition = window.webkitSpeechRecognition = Rec;
  }

  /* ---------- pantalla encendida (Modo manejo): navigator.wakeLock ---------- */
  if (AWAKE) {
    var wl = {
      request: async function () {
        await AWAKE.keepAwake();
        var s = { released: false, type: 'screen', _l: {}, addEventListener: listeners.addEventListener, removeEventListener: listeners.removeEventListener,
          release: async function () { if (s.released) return; s.released = true; await AWAKE.allowSleep().catch(function () {}); fire(s, 'release'); } };
        return s;
      }
    };
    try { Object.defineProperty(navigator, 'wakeLock', { value: wl, configurable: true }); } catch (e) {}
  }

  /* ---------- enlaces externos (Meet/Zoom, correo, páginas de privacidad) ---------- */
  var SITE = 'https://picoenglish.github.io/Pico-English-/';
  var openOut = function (url) {
    try { url = new URL(url, SITE).href; } catch (e) { return; }
    if (LAUNCH) LAUNCH.openUrl({ url: url }).catch(function () { location.href = url; });
    else location.href = url;
  };
  window.PICO_OPEN = openOut;
  window.open = function (url) { if (url) openOut(url); return null; };
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.charAt(0) === '#' || /^javascript:/i.test(h)) return;
    if (a.target === '_blank' || /^(mailto:|tel:|https?:)/i.test(h)) { e.preventDefault(); openOut(h); }
  }, true);
})();
