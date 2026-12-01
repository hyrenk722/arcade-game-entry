// Emberfall: every sound is a short synthesized blip, made in the
// browser at play time. No audio files, no network, nothing to load.
// The context only starts after a first key or click, as browsers ask.

export function createAudio() {
  const audio = {
    context: null,
    muted: false,
  };

  function ensureContext() {
    if (audio.context) {
      if (audio.context.state === 'suspended') audio.context.resume();
      return audio.context;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    audio.context = new AudioContext();
    return audio.context;
  }

  function tone(freqStart, freqEnd, durationMs, type, volume) {
    if (audio.muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), now + durationMs / 1000);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  }

  audio.unlock = function unlockAudio() {
    ensureContext();
  };

  audio.catchEmber = function playCatch() {
    tone(660, 990, 90, 'sine', 0.12);
  };

  audio.catchGold = function playGold() {
    tone(880, 880, 70, 'triangle', 0.14);
    setTimeout(() => tone(1174, 1568, 120, 'triangle', 0.12), 70);
  };

  audio.hitCinder = function playHit() {
    tone(220, 55, 260, 'sawtooth', 0.16);
  };

  audio.flare = function playFlare() {
    tone(330, 1320, 220, 'sine', 0.12);
  };

  audio.waveClear = function playWaveClear() {
    [523, 659, 784].forEach((freq, i) => {
      setTimeout(() => tone(freq, freq, 140, 'triangle', 0.13), i * 90);
    });
  };

  audio.gameOver = function playGameOver() {
    [392, 330, 262, 196].forEach((freq, i) => {
      setTimeout(() => tone(freq, freq * 0.94, 200, 'triangle', 0.13), i * 140);
    });
  };

  return audio;
}
