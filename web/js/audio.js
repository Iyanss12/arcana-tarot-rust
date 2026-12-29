const MUTE_KEY = 'arcana_lab_v2_muted';

class ProceduralAudio {
  constructor() {
    this.ctx = null;
    this.muted = this._loadMuted();
    this.lastHoverAt = 0;
  }

  _loadMuted() {
    try {
      return window.localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      return false;
    }
  }

  setMuted(nextMuted) {
    this.muted = Boolean(nextMuted);
    try {
      window.localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  _ensureCtx() {
    if (this.muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _createNoiseBuffer(ctx, durationSec, warmth = 0.35) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = last * warmth + white * (1 - warmth);
      const env = Math.sin((i / length) * Math.PI);
      data[i] = last * env;
    }
    return buffer;
  }

  _playFilteredNoise(ctx, { duration, startFreq, endFreq, q = 1.4, volume = 0.12, delay = 0, warmth = 0.4 }) {
    const now = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = this._createNoiseBuffer(ctx, duration, warmth);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), now + duration);
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  }

  hoverTick() {
    const now = performance.now();
    if (now - this.lastHoverAt < 65) return;
    this.lastHoverAt = now;

    const ctx = this._ensureCtx();
    if (!ctx) return;

    this._playFilteredNoise(ctx, {
      duration: 0.032,
      startFreq: 2350,
      endFreq: 1650,
      q: 2.2,
      volume: 0.042,
      warmth: 0.28,
    });
  }

  cardPick() {
    const ctx = this._ensureCtx();
    if (!ctx) return;

    this._playFilteredNoise(ctx, {
      duration: 0.11,
      startFreq: 960,
      endFreq: 460,
      q: 1.5,
      volume: 0.11,
      warmth: 0.55,
    });

    const thump = ctx.createOscillator();
    const tGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(140, ctx.currentTime);
    thump.frequency.exponentialRampToValueAtTime(72, ctx.currentTime + 0.075);
    tGain.gain.setValueAtTime(0.04, ctx.currentTime);
    tGain.gain.exponentialRampToValueAtTime(0.0006, ctx.currentTime + 0.08);
    thump.connect(tGain);
    tGain.connect(ctx.destination);
    thump.start();
    thump.stop(ctx.currentTime + 0.085);
  }

  cardFlip() {
    const ctx = this._ensureCtx();
    if (!ctx) return;

    this._playFilteredNoise(ctx, {
      duration: 0.055,
      startFreq: 2800,
      endFreq: 1400,
      q: 1.8,
      volume: 0.11,
      warmth: 0.25,
    });
    this._playFilteredNoise(ctx, {
      duration: 0.125,
      startFreq: 1550,
      endFreq: 680,
      q: 1.35,
      volume: 0.13,
      delay: 0.032,
      warmth: 0.48,
    });
  }

  shuffleTick() {
    const ctx = this._ensureCtx();
    if (!ctx) return;

    for (let i = 0; i < 6; i += 1) {
      const jitter = Math.random() * 0.012;
      this._playFilteredNoise(ctx, {
        duration: 0.046,
        startFreq: 1750 + i * 110,
        endFreq: 860 + i * 50,
        q: 1.9,
        volume: 0.075,
        delay: i * 0.048 + jitter,
        warmth: 0.35,
      });
    }
  }

  revealChime(isMajor = false) {
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const notes = isMajor
      ? [261.63, 392.0, 523.25, 659.25, 783.99]
      : [293.66, 440.0, 587.33];
    const peak = isMajor ? 0.028 : 0.022;
    const tail = isMajor ? 1.35 : 0.85;

    notes.forEach((freq, idx) => {
      const t = ctx.currentTime + idx * (isMajor ? 0.065 : 0.055);
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const oGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + tail);

      oGain.gain.setValueAtTime(0.0001, t);
      oGain.gain.linearRampToValueAtTime(peak * 0.16, t + 0.02);
      oGain.gain.exponentialRampToValueAtTime(0.0001, t + tail * 0.55);

      osc.connect(gain);
      overtone.connect(oGain);
      oGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + tail + 0.05);
      overtone.stop(t + tail * 0.6);
    });
  }

  majorChime() {
    this.revealChime(true);
  }
}

export const soundFx = new ProceduralAudio();
