'use strict';
// Procedural Web Audio API SFX Engine (zero external audio files)
/* ================= PUNCHY WEB AUDIO ENGINE ================= */

const AudioEngine = {

  ctx: null, comp: null, master: null, muted: false,

  init() {

    if (!this.ctx) {

      const AC = window.AudioContext || window.webkitAudioContext;

      if (!AC) return;

      this.ctx = new AC();

      this.comp = this.ctx.createDynamicsCompressor();

      this.comp.threshold.value = -12;

      this.comp.knee.value = 18;

      this.comp.ratio.value = 6;

      this.master = this.ctx.createGain();

      this.master.gain.value = 0.85;

      this.comp.connect(this.master);

      this.master.connect(this.ctx.destination);

    }

    if (this.ctx.state === 'suspended' && !document.hidden) {

      this.ctx.resume().catch(() => {});

    }

  },

  toggleMute() {

    this.muted = !this.muted;

    const icon = this.muted ? '🔇' : '🔊';

    ['btn-mute', 'btn-prep-mute', 'btn-title-mute'].forEach(id => {

      const el = document.getElementById(id);

      if (el) el.textContent = icon;

    });

  },

  tone(freq, dur, type = 'sine', vol = 0.12, delay = 0, slideTo = null) {

    if (this.muted || !this.ctx || document.hidden) return;

    const t = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();

    const gain = this.ctx.createGain();

    osc.type = type;

    osc.frequency.setValueAtTime(freq, t);

    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);

    gain.gain.setValueAtTime(0.0001, t);

    gain.gain.linearRampToValueAtTime(vol, t + 0.009);

    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(gain); gain.connect(this.comp);

    osc.start(t); osc.stop(t + dur + 0.03);

  },

  noise(dur, vol = 0.12, filterFreq = 1600, q = 1.2) {

    if (this.muted || !this.ctx || document.hidden) return;

    const t = this.ctx.currentTime;

    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));

    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);

    const data = buf.getChannelData(0);

    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.4);

    const src = this.ctx.createBufferSource();

    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();

    filter.type = 'bandpass'; filter.frequency.setValueAtTime(filterFreq, t); filter.Q.value = q;

    const gain = this.ctx.createGain();

    gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(filter); filter.connect(gain); gain.connect(this.comp);

    src.start(t);

  },

  playCard(cost = 2) {

    const base = 360 + (cost - 1) * 70;

    this.noise(0.045, 0.13, 1900, 2.2);

    this.tone(base, 0.11, 'triangle', 0.14, 0, base * 1.45);

    this.tone(base * 1.5, 0.14, 'sine', 0.09, 0.03, base * 1.9);

  },

  playSlash(isCrit) {

    if (isCrit) {

      this.noise(0.11, 0.22, 2900, 1.6);

      this.tone(135, 0.19, 'sine', 0.26, 0, 42);

      this.tone(1046.5, 0.24, 'triangle', 0.11, 0.01, 1396.9);

      this.tone(1568, 0.28, 'sine', 0.075, 0.025);

    } else {

      this.noise(0.085, 0.16, 1750, 1.3);

      this.tone(165, 0.1, 'triangle', 0.18, 0, 62);

    }

  },

  playThud() { this.noise(0.055, 0.1, 680, 1.0); this.tone(115, 0.09, 'sine', 0.17, 0, 48); },

  playDodge() { this.noise(0.09, 0.11, 2400, 2.2); this.tone(520, 0.1, 'sine', 0.06, 0, 820); },

  playEnemyDefeat() { this.tone(190, 0.12, 'triangle', 0.18, 0, 68); this.tone(587.33, 0.28, 'sine', 0.09, 0.04); this.tone(880, 0.36, 'sine', 0.075, 0.09); },

  playStatUp() { this.tone(523.25, 0.14, 'triangle', 0.09, 0.01); this.tone(659.25, 0.18, 'sine', 0.085, 0.06); },

  playMerge() {

    [293.66, 392.0, 440.0, 587.33, 783.99, 1046.5].forEach((f, i) => {

      this.tone(f, 0.65 + i * 0.06, i < 2 ? 'triangle' : 'sine', 0.12 - i * 0.01, i * 0.055);

    });

    this.tone(1174.66, 0.9, 'sine', 0.06, 0.26);

    this.tone(1567.98, 1.05, 'sine', 0.045, 0.32);

  },

  playVictory() { [392, 493.88, 587.33, 783.99].forEach((f, i) => this.tone(f, 0.45, 'triangle', 0.12, i * 0.09)); this.tone(1174.66, 0.7, 'sine', 0.07, 0.36); },

  playDefeat() { [293.66, 261.63, 220, 174.61].forEach((f, i) => this.tone(f, 0.48, 'triangle', 0.11, i * 0.14)); }

};

