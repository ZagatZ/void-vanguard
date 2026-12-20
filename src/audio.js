((VV) => {
  'use strict';

  let ctx = null;
  let sfxGain = null;
  let musicGain = null;
  let musicTimer = null;
  let musicMode = 'menu'; // 'menu' | 'playing' | 'boss' | 'paused'
  let stepIndex = 0;

  const lastPlayed = Object.create(null);
  let xpCombo = 0;
  let xpComboTime = 0;

  // Synthwave A-minor progression notes (Hz)
  const BASS_SEQ = [55.0, 55.0, 55.0, 55.0, 43.65, 43.65, 43.65, 43.65, 65.41, 65.41, 65.41, 65.41, 49.0, 49.0, 61.74, 49.0];
  const ARP_MENU = [220, 261.63, 329.63, 440, 174.61, 220, 261.63, 349.23, 196, 246.94, 293.66, 392, 164.81, 246.94, 329.63, 246.94];
  const ARP_PLAY = [440, 523.25, 659.25, 523.25, 349.23, 440, 523.25, 440, 392, 493.88, 587.33, 493.88, 329.63, 440, 659.25, 587.33];
  const BOSS_LEAD = [440, 0, 523.25, 0, 659.25, 622.25, 587.33, 0, 523.25, 0, 493.88, 0, 440, 440, 392, 493.88];

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended' && ctx.resume) {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      sfxGain = ctx.createGain();
      musicGain = ctx.createGain();
      sfxGain.connect(ctx.destination);
      musicGain.connect(ctx.destination);
      syncVolume();
      return ctx;
    } catch {
      return null;
    }
  }

  function syncVolume() {
    if (!VV.storage) return;
    const s = VV.storage.get().settings;
    if (sfxGain) {
      sfxGain.gain.value = s.muted ? 0 : s.volume * 0.6;
    }
    if (musicGain) {
      const modeScale = musicMode === 'paused' ? 0.35 : (musicMode === 'menu' ? 0.55 : (musicMode === 'boss' ? 1.05 : 0.85));
      musicGain.gain.value = (s.muted || s.musicMuted) ? 0 : s.musicVolume * 0.34 * modeScale;
    }
  }

  function tone({ type = 'sine', f0 = 440, f1 = 220, dur = 0.08, vol = 0.14, delay = 0, target = 'sfx', filterFreq = 0 }) {
    const ac = ensureCtx();
    if (!ac) return;
    const bus = target === 'music' ? musicGain : sfxGain;
    if (!bus) return;
    const s = VV.storage ? VV.storage.get().settings : { muted: false, volume: 0.65, musicMuted: false, musicVolume: 0.4 };
    if (s.muted) return;
    if (target === 'music' && (s.musicMuted || s.musicVolume <= 0.001)) return;
    if (target === 'sfx' && s.volume <= 0.001) return;

    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(28, f0), t0);
    if (f1 !== f0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1), t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.014, dur * 0.28));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    if (filterFreq > 0 && ac.createBiquadFilter) {
      const flt = ac.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = filterFreq;
      osc.connect(flt);
      flt.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(bus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function noise({ dur = 0.14, vol = 0.12, filterFreq = 800 }) {
    const ac = ensureCtx();
    if (!ac || !sfxGain) return;
    const s = VV.storage ? VV.storage.get().settings : { muted: false, volume: 0.65 };
    if (s.muted || s.volume <= 0.001) return;
    const sampleCount = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, sampleCount, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ac.createGain();
    const t0 = ac.currentTime;
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxGain);
    src.start(t0);
  }

  function tickMusic() {
    if (!ctx || ctx.state !== 'running') return;
    const s = VV.storage ? VV.storage.get().settings : { muted: false, musicMuted: false, musicVolume: 0.4 };
    if (s.muted || s.musicMuted || s.musicVolume <= 0.001) return;

    const i = stepIndex % 16;
    stepIndex = (stepIndex + 1) % 64;

    if (musicMode === 'menu' || musicMode === 'paused') {
      // Soft space pad + slow ambient arpeggio
      if (i % 2 === 0) {
        const arp = ARP_MENU[(i / 2) % ARP_MENU.length];
        tone({ type: 'sine', f0: arp, f1: arp, dur: 0.34, vol: 0.16, target: 'music', filterFreq: 900 });
      }
      if (i % 8 === 0) {
        const bass = BASS_SEQ[i];
        tone({ type: 'triangle', f0: bass, f1: bass, dur: 0.85, vol: 0.22, target: 'music', filterFreq: 340 });
      }
    } else if (musicMode === 'playing') {
      // Driving rolling synthwave bass + soft kick + neon pluck
      const bass = BASS_SEQ[i];
      tone({ type: 'sawtooth', f0: bass, f1: bass, dur: 0.125, vol: i % 2 === 0 ? 0.26 : 0.16, target: 'music', filterFreq: 520 });
      if (i % 4 === 0) {
        tone({ type: 'sine', f0: 132, f1: 38, dur: 0.13, vol: 0.42, target: 'music' });
      }
      if (i % 2 === 1) {
        const arp = ARP_PLAY[i];
        tone({ type: 'triangle', f0: arp, f1: arp, dur: 0.11, vol: 0.12, target: 'music', filterFreq: 1650 });
      }
    } else if (musicMode === 'boss') {
      // High energy boss synthwave!
      const bass = BASS_SEQ[i] * (i % 2 === 1 ? 2 : 1);
      tone({ type: 'sawtooth', f0: bass, f1: bass, dur: 0.11, vol: 0.28, target: 'music', filterFreq: 920 });
      if (i % 2 === 0) {
        tone({ type: 'sine', f0: 155, f1: 36, dur: 0.12, vol: 0.44, target: 'music' });
      }
      const lead = BOSS_LEAD[i];
      if (lead > 0) {
        tone({ type: 'square', f0: lead, f1: lead * 0.995, dur: 0.16, vol: 0.11, target: 'music', filterFreq: 2100 });
      }
    }
  }

  function startMusic() {
    if (musicTimer || typeof setInterval !== 'function') return;
    ensureCtx();
    musicTimer = setInterval(tickMusic, 145);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setMusicMode(mode) {
    if (mode !== 'menu' && mode !== 'playing' && mode !== 'boss' && mode !== 'paused') return;
    musicMode = mode;
    syncVolume();
  }

  function vibrate(pattern) {
    try {
      if (!VV.storage || !VV.storage.get().settings.haptics) return;
      if (globalThis.navigator && typeof globalThis.navigator.vibrate === 'function') {
        globalThis.navigator.vibrate(pattern);
      }
    } catch {
      // ignore unsupported vibrate errors
    }
  }

  function canPlay(id, minGapMs) {
    const now = performance.now ? performance.now() : Date.now();
    const prev = lastPlayed[id] || 0;
    if (now - prev < minGapMs) return false;
    lastPlayed[id] = now;
    return true;
  }

  function play(name) {
    switch (name) {
      case 'unlock':
        ensureCtx();
        syncVolume();
        startMusic();
        break;
      case 'plasma':
        if (!canPlay('plasma', 65)) return;
        tone({ type: 'triangle', f0: 820, f1: 280, dur: 0.065, vol: 0.08 });
        break;
      case 'railgun':
        if (!canPlay('railgun', 100)) return;
        tone({ type: 'sawtooth', f0: 1400, f1: 110, dur: 0.18, vol: 0.14 });
        noise({ dur: 0.1, vol: 0.1, filterFreq: 2400 });
        break;
      case 'missile':
        if (!canPlay('missile', 110)) return;
        tone({ type: 'sine', f0: 260, f1: 680, dur: 0.14, vol: 0.07 });
        noise({ dur: 0.12, vol: 0.05, filterFreq: 1100 });
        break;
      case 'zap':
        if (!canPlay('zap', 80)) return;
        tone({ type: 'square', f0: 1120, f1: 360, dur: 0.07, vol: 0.06 });
        break;
      case 'emp':
        if (!canPlay('emp', 140)) return;
        tone({ type: 'sine', f0: 190, f1: 42, dur: 0.34, vol: 0.22 });
        tone({ type: 'triangle', f0: 420, f1: 90, dur: 0.22, vol: 0.1 });
        break;
      case 'explosion':
        if (!canPlay('explosion', 55)) return;
        noise({ dur: 0.18, vol: 0.12, filterFreq: 640 });
        tone({ type: 'sawtooth', f0: 140, f1: 35, dur: 0.16, vol: 0.1 });
        break;
      case 'explosionBig':
        if (!canPlay('explosionBig', 120)) return;
        noise({ dur: 0.38, vol: 0.2, filterFreq: 480 });
        tone({ type: 'sawtooth', f0: 120, f1: 28, dur: 0.35, vol: 0.18 });
        break;
      case 'xp': {
        if (!canPlay('xp', 38)) return;
        const now = performance.now ? performance.now() : Date.now();
        if (now - xpComboTime < 450) xpCombo = Math.min(12, xpCombo + 1);
        else xpCombo = 0;
        xpComboTime = now;
        const base = 520 * Math.pow(1.06, xpCombo);
        tone({ type: 'sine', f0: base, f1: base * 1.25, dur: 0.065, vol: 0.075 });
        break;
      }
      case 'pickup':
        if (!canPlay('pickup', 80)) return;
        tone({ type: 'sine', f0: 540, f1: 980, dur: 0.14, vol: 0.12 });
        tone({ type: 'triangle', f0: 810, f1: 1240, dur: 0.12, vol: 0.08, delay: 0.05 });
        break;
      case 'dash':
        if (!canPlay('dash', 90)) return;
        tone({ type: 'sawtooth', f0: 660, f1: 160, dur: 0.16, vol: 0.12 });
        noise({ dur: 0.14, vol: 0.08, filterFreq: 1800 });
        break;
      case 'shieldHit':
        if (!canPlay('shieldHit', 70)) return;
        tone({ type: 'sine', f0: 760, f1: 310, dur: 0.09, vol: 0.13 });
        break;
      case 'shieldBreak':
        if (!canPlay('shieldBreak', 150)) return;
        tone({ type: 'square', f0: 520, f1: 90, dur: 0.28, vol: 0.18 });
        noise({ dur: 0.22, vol: 0.16, filterFreq: 1200 });
        break;
      case 'hullHit':
        if (!canPlay('hullHit', 90)) return;
        tone({ type: 'sawtooth', f0: 180, f1: 60, dur: 0.16, vol: 0.18 });
        break;
      case 'levelup':
        tone({ type: 'triangle', f0: 440, f1: 440, dur: 0.14, vol: 0.14, delay: 0 });
        tone({ type: 'triangle', f0: 554, f1: 554, dur: 0.14, vol: 0.14, delay: 0.08 });
        tone({ type: 'triangle', f0: 659, f1: 659, dur: 0.16, vol: 0.15, delay: 0.16 });
        tone({ type: 'sine', f0: 880, f1: 990, dur: 0.28, vol: 0.16, delay: 0.24 });
        break;
      case 'evolution':
        tone({ type: 'sawtooth', f0: 330, f1: 330, dur: 0.18, vol: 0.12, delay: 0 });
        tone({ type: 'sawtooth', f0: 440, f1: 440, dur: 0.18, vol: 0.12, delay: 0.09 });
        tone({ type: 'triangle', f0: 659, f1: 659, dur: 0.22, vol: 0.15, delay: 0.18 });
        tone({ type: 'sine', f0: 880, f1: 1320, dur: 0.45, vol: 0.18, delay: 0.28 });
        break;
      case 'bossWarn':
        tone({ type: 'sawtooth', f0: 220, f1: 180, dur: 0.26, vol: 0.16, delay: 0 });
        tone({ type: 'sawtooth', f0: 220, f1: 180, dur: 0.26, vol: 0.16, delay: 0.34 });
        tone({ type: 'sawtooth', f0: 260, f1: 160, dur: 0.42, vol: 0.18, delay: 0.68 });
        break;
      case 'click':
        tone({ type: 'sine', f0: 680, f1: 860, dur: 0.045, vol: 0.07 });
        break;
      default:
        break;
    }
  }

  VV.audio = {
    play,
    syncVolume,
    startMusic,
    stopMusic,
    setMusicMode,
    vibrate,
  };
})(globalThis.VV = globalThis.VV || {});
