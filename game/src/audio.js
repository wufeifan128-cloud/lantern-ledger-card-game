// Synthesised sound: paper, flame and a soft bell, all from WebAudio
// oscillators and filtered noise. No audio files, nothing to download.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, length, type, volume, slideTo) {
    const ac = ensureContext();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t0 = ac.currentTime + start;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + length);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + length + 0.05);
  }

  function paperNoise(start, length, volume) {
    const ac = ensureContext();
    if (!ac || muted) return;
    const frames = Math.floor(ac.sampleRate * length);
    const buffer = ac.createBuffer(1, frames, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const source = ac.createBufferSource();
    source.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    const gain = ac.createGain();
    gain.gain.value = volume || 0.08;
    source.connect(filter).connect(gain).connect(ac.destination);
    source.start(ac.currentTime + start);
  }

  const sounds = {
    deal() { paperNoise(0, 0.12, 0.06); paperNoise(0.07, 0.12, 0.05); },
    playCard(suit) {
      paperNoise(0, 0.1, 0.09);
      const base = { ember: 392, tide: 330, gale: 494, stone: 262, wild: 587, curse: 196 }[suit] || 392;
      tone(base, 0.02, 0.18, 'triangle', 0.11, base * 1.5);
    },
    hit(big) { tone(big ? 110 : 150, 0, 0.22, 'sawtooth', 0.1, 55); paperNoise(0, 0.08, 0.1); },
    block() { tone(220, 0, 0.16, 'square', 0.05); tone(330, 0.05, 0.14, 'square', 0.04); },
    heal() { tone(523, 0, 0.25, 'sine', 0.09); tone(659, 0.1, 0.3, 'sine', 0.09); tone(784, 0.2, 0.35, 'sine', 0.08); },
    chain(count) { const f = 440 * Math.pow(1.122, Math.min(count, 8)); tone(f, 0, 0.2, 'triangle', 0.12); tone(f * 1.5, 0.06, 0.22, 'triangle', 0.08); },
    balanced() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.32, 'triangle', 0.11)); },
    hurt() { tone(196, 0, 0.25, 'sawtooth', 0.09, 98); },
    bell() { tone(880, 0, 0.9, 'sine', 0.1); tone(1318, 0, 0.6, 'sine', 0.04); },
    win() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.5, 'triangle', 0.12)); sounds.bell(); },
    loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.22, 0.55, 'sine', 0.1)); },
    click() { tone(660, 0, 0.07, 'triangle', 0.06); },
  };

  return {
    play(name, arg) {
      if (muted) return;
      if (sounds[name]) sounds[name](arg);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() { return muted; },
    unlock() { ensureContext(); },
  };
}
