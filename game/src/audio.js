// GOBBLE DASH — every sound is synthesised with WebAudio in this file:
// no audio files, nothing to load, fully offline. The world emits named
// events ('gobble', 'squawk', 'thud', 'chime', 'sting', 'fanfare', ...)
// and this module turns them into noise and tones.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  /** One oscillator note with a quick envelope. */
  function tone(freqFrom, freqTo, seconds, type, volume, delay = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  /** A burst of filtered noise: thuds, rustles, steam. */
  function noise(seconds, volume, delay = 0, freq = 900) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + delay;
    const len = Math.max(1, Math.floor(ac.sampleRate * seconds));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  const sounds = {
    gobble() {
      // A wobbly gobble: five fast warbles dropping in pitch.
      for (let i = 0; i < 5; i++) tone(620 - i * 55, 300, 0.07, 'sawtooth', 0.10, i * 0.06);
    },
    squawk() {
      tone(880, 1400, 0.10, 'square', 0.12);
      tone(1200, 500, 0.16, 'square', 0.10, 0.08);
    },
    thud() {
      noise(0.14, 0.30, 0, 300);
      tone(120, 55, 0.16, 'sine', 0.30);
    },
    chime() {
      // Corn: a little rising arpeggio, like a dinner bell.
      tone(1046, 1046, 0.10, 'triangle', 0.14);
      tone(1318, 1318, 0.10, 'triangle', 0.14, 0.07);
      tone(1568, 1568, 0.16, 'triangle', 0.14, 0.14);
    },
    pie() {
      tone(784, 784, 0.09, 'triangle', 0.15);
      tone(988, 988, 0.09, 'triangle', 0.15, 0.08);
      tone(1175, 1175, 0.20, 'triangle', 0.16, 0.16);
    },
    sting() {
      // The farmer is close: a rising tension figure.
      tone(196, 392, 0.30, 'sawtooth', 0.07);
      tone(208, 415, 0.30, 'sawtooth', 0.06, 0.05);
    },
    spotted() {
      tone(660, 660, 0.08, 'square', 0.14);
      tone(660, 660, 0.08, 'square', 0.14, 0.12);
      tone(990, 990, 0.18, 'square', 0.15, 0.24);
    },
    closecall() {
      tone(523, 1046, 0.22, 'triangle', 0.16);
      noise(0.20, 0.06, 0, 2400);
    },
    knife() {
      noise(0.10, 0.10, 0, 4200);
      tone(1800, 700, 0.10, 'sine', 0.05);
    },
    oven() {
      noise(0.30, 0.16, 0, 500);
      tone(90, 60, 0.30, 'sawtooth', 0.10);
    },
    stage() {
      tone(392, 392, 0.10, 'triangle', 0.14);
      tone(523, 523, 0.10, 'triangle', 0.14, 0.09);
      tone(659, 659, 0.18, 'triangle', 0.15, 0.18);
    },
    fanfare() {
      // Escaped: a proper pardon fanfare.
      const notes = [523, 659, 784, 1046, 784, 1046];
      notes.forEach((f, i) => tone(f, f, i === notes.length - 1 ? 0.5 : 0.14, 'triangle', 0.16, i * 0.13));
      noise(0.5, 0.05, 0, 3000);
    },
    trombone() {
      // Caught: the saddest slide in the barnyard.
      tone(392, 370, 0.35, 'sawtooth', 0.10);
      tone(370, 349, 0.35, 'sawtooth', 0.10, 0.36);
      tone(349, 311, 0.70, 'sawtooth', 0.11, 0.72);
    },
    jump() {
      tone(300, 620, 0.12, 'sine', 0.07);
    },
    slide() {
      noise(0.16, 0.08, 0, 1600);
    },
  };

  return {
    /** Play the sound for a world event name, if it has one. */
    play(name) {
      if (muted) return;
      const fn = sounds[name];
      if (fn) fn();
    },
    /** Warm the context up on the first user gesture. */
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}
