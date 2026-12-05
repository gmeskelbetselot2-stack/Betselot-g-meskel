// Practice timer: counts up in seconds, with start / pause / reset.

export class PracticeTimer {
  constructor({ onTick, onStateChange } = {}) {
    this.onTick = onTick ?? (() => {});
    this.onStateChange = onStateChange ?? (() => {});
    this.accumulatedMs = 0;
    this.startedAt = 0;
    this.interval = null;
  }

  get running() {
    return this.interval !== null;
  }

  /** Elapsed time in seconds, including the current running stretch. */
  get elapsed() {
    const current = this.running ? performance.now() - this.startedAt : 0;
    return (this.accumulatedMs + current) / 1000;
  }

  start() {
    if (this.running) return;
    this.startedAt = performance.now();
    this.interval = setInterval(() => this.onTick(this.elapsed), 200);
    this.onTick(this.elapsed);
    this.onStateChange('running');
  }

  pause() {
    if (!this.running) return;
    this.accumulatedMs += performance.now() - this.startedAt;
    clearInterval(this.interval);
    this.interval = null;
    this.onTick(this.elapsed);
    this.onStateChange('paused');
  }

  reset() {
    clearInterval(this.interval);
    this.interval = null;
    this.accumulatedMs = 0;
    this.onTick(0);
    this.onStateChange('ready');
  }
}
