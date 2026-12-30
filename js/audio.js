// Procedural Web Audio API SFX (No external audio files required yet)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  tone(freq, duration = 0.12, type = "sine", vol = 0.08, endFreq = null) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playRoll() { this.tone(320, 0.08, "triangle", 0.08, 540); }
  playStep() { this.tone(190, 0.06, "sine", 0.06, 140); }
  playReveal() { this.tone(420, 0.14, "triangle", 0.08, 620); }
  playDeliver() {
    this.tone(240, 0.12, "sawtooth", 0.06, 480);
    setTimeout(() => this.tone(560, 0.16, "triangle", 0.07, 720), 90);
  }
  playWolf() { this.tone(220, 0.35, "sawtooth", 0.09, 95); }
  playHeal() { this.tone(440, 0.22, "sine", 0.08, 660); }
  playBlizzard() { this.tone(150, 0.45, "sawtooth", 0.07, 70); }
  playHeli() {
    for (let i = 0; i < 4; i++) {
      setTimeout(() => this.tone(110, 0.09, "square", 0.05, 85), i * 110);
    }
  }
}

export const sfx = new SoundEngine();
