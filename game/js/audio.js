// Tiny WebAudio sound effects, generated in code so the game needs
// no audio files and stays fully offline.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  tone(freq, startIn, dur, type, gainPeak) {
    const ctx = this.ensure();
    if (!ctx || !this.enabled) return;
    const t0 = ctx.currentTime + startIn;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  find() {
    this.tone(880, 0, 0.12, "sine", 0.16);
    this.tone(1318, 0.07, 0.16, "sine", 0.14);
  }

  miss() {
    this.tone(196, 0, 0.16, "square", 0.07);
    this.tone(147, 0.05, 0.18, "square", 0.06);
  }

  hint() {
    this.tone(1046, 0, 0.1, "triangle", 0.12);
    this.tone(1046, 0.13, 0.1, "triangle", 0.12);
  }

  win() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, i * 0.11, 0.22, "triangle", 0.15));
  }

  fail() {
    [392, 330, 262].forEach((f, i) => this.tone(f, i * 0.13, 0.2, "triangle", 0.12));
  }

  click() {
    this.tone(660, 0, 0.06, "sine", 0.08);
  }
}
