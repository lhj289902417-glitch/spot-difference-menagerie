'use strict';
/* Twilight Menagerie — synthesized WebAudio sound. No audio files:
   every chime, buzz and pad chord is built from oscillators. */
window.TM = window.TM || {};

TM.Audio = (function () {
  let ctx = null;
  let master = null;
  let padNodes = null;
  let muted = false;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, dur, type, vol, delay, glideTo) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  /* Pentatonic ladder so longer streaks literally sound higher. */
  const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5];

  return {
    unlock: function () { ensure(); },
    setMuted: function (m) {
      muted = !!m;
      if (master) master.gain.value = muted ? 0 : 0.5;
    },
    isMuted: function () { return muted; },
    click: function () { tone(740, 0.07, 'triangle', 0.10); },
    find: function (streak) {
      const base = LADDER[Math.min(streak, LADDER.length - 1)];
      tone(base, 0.34, 'sine', 0.22);
      tone(base * 1.5, 0.30, 'sine', 0.12, 0.05);
      tone(base * 2, 0.42, 'triangle', 0.08, 0.10);
    },
    wrong: function () {
      tone(196, 0.22, 'sawtooth', 0.10, 0, 147);
      tone(98, 0.26, 'square', 0.05, 0.02, 82);
    },
    hint: function () {
      tone(1318.5, 0.5, 'sine', 0.10);
      tone(1760, 0.55, 'sine', 0.07, 0.09);
      tone(2093, 0.6, 'sine', 0.05, 0.18);
    },
    win: function () {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      notes.forEach(function (f, i) { tone(f, 0.5, 'triangle', 0.16, i * 0.13); });
      tone(261.63, 1.3, 'sine', 0.10, 0);
      tone(392, 1.3, 'sine', 0.07, 0.13);
    },
    unlockJingle: function () {
      tone(659.25, 0.3, 'triangle', 0.14);
      tone(987.77, 0.45, 'triangle', 0.14, 0.12);
    },
    /* Very quiet two-oscillator pad under each painting. */
    startPad: function (rootFreq) {
      if (!ensure() || padNodes) return;
      const g = ctx.createGain();
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 2.5);
      const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = rootFreq;
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = rootFreq * 1.5;
      const o3 = ctx.createOscillator(); o3.type = 'triangle'; o3.frequency.value = rootFreq * 2.02;
      const g3 = ctx.createGain(); g3.gain.value = 0.25;
      o1.connect(g); o2.connect(g); o3.connect(g3); g3.connect(g);
      g.connect(master);
      o1.start(); o2.start(); o3.start();
      padNodes = { g: g, oscs: [o1, o2, o3] };
    },
    stopPad: function () {
      if (!padNodes || !ctx) return;
      const nodes = padNodes; padNodes = null;
      nodes.g.gain.cancelScheduledValues(ctx.currentTime);
      nodes.g.gain.setValueAtTime(nodes.g.gain.value, ctx.currentTime);
      nodes.g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
      nodes.oscs.forEach(function (o) { o.stop(ctx.currentTime + 0.7); });
    },
  };
})();
