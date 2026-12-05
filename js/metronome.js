// Web Audio metronome. Clicks are scheduled slightly ahead of time so the
// tempo stays steady even when the main thread is busy.

const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_S = 0.12;

export class Metronome {
  constructor({ onBeat } = {}) {
    this.onBeat = onBeat ?? (() => {});
    this.bpm = 90;
    this.beatsPerBar = 4;
    this.audioContext = null;
    this.timer = null;
    this.nextNoteTime = 0;
    this.currentBeat = 0;
  }

  get running() {
    return this.timer !== null;
  }

  setBpm(bpm) {
    this.bpm = Math.min(200, Math.max(40, Math.round(bpm)));
  }

  setBeatsPerBar(beats) {
    this.beatsPerBar = Math.max(1, Math.round(beats));
  }

  start() {
    if (this.running) return;
    const ctx = this.ensureAudio();
    if (ctx.state === 'suspended') ctx.resume();

    this.currentBeat = 0;
    this.nextNoteTime = ctx.currentTime + 0.08;
    this.timer = setInterval(() => this.schedule(), LOOKAHEAD_MS);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
  }

  ensureAudio() {
    if (!this.audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioContextClass();
    }
    return this.audioContext;
  }

  schedule() {
    const ctx = this.audioContext;
    while (this.nextNoteTime < ctx.currentTime + SCHEDULE_AHEAD_S) {
      this.click(this.currentBeat, this.nextNoteTime);
      this.nextNoteTime += 60 / this.bpm;
      this.currentBeat = (this.currentBeat + 1) % this.beatsPerBar;
    }
  }

  click(beat, time) {
    const ctx = this.audioContext;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.frequency.value = beat === 0 ? 1320 : 880;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(beat === 0 ? 0.5 : 0.3, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);

    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(time);
    oscillator.stop(time + 0.08);

    // Keep the visual beat dots in step with the sound.
    const delay = Math.max(0, (time - ctx.currentTime) * 1000);
    setTimeout(() => this.onBeat(beat), delay);
  }
}
