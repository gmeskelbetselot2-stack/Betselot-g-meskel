import { PracticeTimer } from './timer.js';
import { Metronome } from './metronome.js';
import {
  addSession,
  loadSessions,
  loadSettings,
  removeSession,
  saveSettings,
} from './storage.js';

const $ = (id) => document.getElementById(id);

// --- Elements -------------------------------------------------------------
const instrumentSelect = $('instrument');

const timerDisplay = $('timer-display');
const timerSub = $('timer-sub');
const timerState = $('timer-state');
const timerToggle = $('timer-toggle');
const timerReset = $('timer-reset');
const timerSave = $('timer-save');

const bpmRange = $('bpm');
const bpmValue = $('bpm-value');
const bpmDown = $('bpm-down');
const bpmUp = $('bpm-up');
const beatsSelect = $('beats');
const tapButton = $('tap-tempo');
const metroToggle = $('metro-toggle');
const metroState = $('metro-state');
const beatDots = $('beat-dots');

const statTotal = $('stat-total');
const statCount = $('stat-count');
const statWeek = $('stat-week');

const logList = $('log-list');
const logEmpty = $('log-empty');
const logCount = $('log-count');

// --- Formatting helpers ---------------------------------------------------
const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function formatDuration(totalSeconds) {
  const seconds = Math.round(totalSeconds);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest ? `${minutes}m ${rest}s` : `${minutes}m`;
}

function formatTotal(totalSeconds) {
  if (totalSeconds < 60) return `${Math.round(totalSeconds)}s`;
  const minutes = Math.round(totalSeconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function formatDate(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date);
}

function newId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `s-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// --- Timer ----------------------------------------------------------------
const timer = new PracticeTimer({
  onTick: updateTimerUI,
  onStateChange: updateTimerUI,
});

function updateTimerUI() {
  const elapsed = timer.elapsed;
  const running = timer.running;

  timerDisplay.textContent = formatClock(elapsed);
  timerState.textContent = running ? 'Running' : elapsed > 0 ? 'Paused' : 'Ready';
  timerToggle.textContent = running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start';
  timerReset.disabled = elapsed === 0 && !running;
  timerSave.disabled = elapsed < 1;
  timerSub.textContent = running
    ? `Practising ${instrumentSelect.value.toLowerCase()} — keep going.`
    : 'Pick your instrument and start playing.';
}

timerToggle.addEventListener('click', () => {
  if (timer.running) timer.pause();
  else timer.start();
});

timerReset.addEventListener('click', () => timer.reset());

timerSave.addEventListener('click', () => {
  const seconds = Math.round(timer.elapsed);
  if (seconds < 1) return;

  addSession({
    id: newId(),
    instrument: instrumentSelect.value,
    seconds,
    bpm: metronome.bpm,
    createdAt: new Date().toISOString(),
  });

  timer.reset();
  renderLog();
});

// --- Metronome ------------------------------------------------------------
const metronome = new Metronome({ onBeat: highlightBeat });

function buildDots(count) {
  beatDots.replaceChildren();
  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement('span');
    dot.className = i === 0 ? 'beat-dot accent' : 'beat-dot';
    beatDots.append(dot);
  }
}

function highlightBeat(index) {
  [...beatDots.children].forEach((dot, i) => {
    dot.classList.toggle('is-active', i === index);
  });
}

function clearDots() {
  [...beatDots.children].forEach((dot) => dot.classList.remove('is-active'));
}

function setBpm(value) {
  metronome.setBpm(value);
  bpmRange.value = metronome.bpm;
  bpmValue.textContent = metronome.bpm;
  persistSettings();
}

function setMetronomeRunning(running) {
  metroToggle.textContent = running ? 'Stop metronome' : 'Start metronome';
  metroState.textContent = running ? 'Playing' : 'Stopped';
  if (!running) clearDots();
}

bpmRange.addEventListener('input', () => setBpm(Number(bpmRange.value)));
bpmDown.addEventListener('click', () => setBpm(metronome.bpm - 5));
bpmUp.addEventListener('click', () => setBpm(metronome.bpm + 5));

beatsSelect.addEventListener('change', () => {
  const beats = Number(beatsSelect.value);
  const wasRunning = metronome.running;

  if (wasRunning) metronome.stop();
  metronome.setBeatsPerBar(beats);
  buildDots(beats);

  if (wasRunning) metronome.start();
  setMetronomeRunning(wasRunning);
  persistSettings();
});

metroToggle.addEventListener('click', () => {
  if (metronome.running) {
    metronome.stop();
    setMetronomeRunning(false);
  } else {
    metronome.start();
    setMetronomeRunning(true);
  }
});

let taps = [];
tapButton.addEventListener('click', () => {
  const now = performance.now();
  if (taps.length && now - taps[taps.length - 1] > 2000) taps = [];

  taps.push(now);
  taps = taps.slice(-5);
  if (taps.length < 2) return;

  const intervals = taps.slice(1).map((tap, i) => tap - taps[i]);
  const average = intervals.reduce((sum, gap) => sum + gap, 0) / intervals.length;
  setBpm(Math.round(60000 / average));
});

// --- Settings -------------------------------------------------------------
const settings = loadSettings();
if ([...instrumentSelect.options].some((option) => option.value === settings.instrument)) {
  instrumentSelect.value = settings.instrument;
}
metronome.setBpm(settings.bpm);
metronome.setBeatsPerBar(settings.beats);
bpmRange.value = metronome.bpm;
bpmValue.textContent = metronome.bpm;
beatsSelect.value = String(metronome.beatsPerBar);
buildDots(metronome.beatsPerBar);

function persistSettings() {
  saveSettings({
    instrument: instrumentSelect.value,
    bpm: metronome.bpm,
    beats: metronome.beatsPerBar,
  });
}

instrumentSelect.addEventListener('change', () => {
  persistSettings();
  updateTimerUI();
});

// --- Practice log & stats -------------------------------------------------
function renderStats() {
  const sessions = loadSessions();
  const total = sessions.reduce((sum, session) => sum + (Number(session.seconds) || 0), 0);
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const week = sessions
    .filter((session) => new Date(session.createdAt).getTime() >= weekAgo)
    .reduce((sum, session) => sum + (Number(session.seconds) || 0), 0);

  statTotal.textContent = formatTotal(total);
  statCount.textContent = String(sessions.length);
  statWeek.textContent = formatTotal(week);
  logCount.textContent = `${sessions.length} ${sessions.length === 1 ? 'session' : 'sessions'}`;
  logEmpty.hidden = sessions.length > 0;
}

function renderLog() {
  const sessions = loadSessions();
  logList.replaceChildren();

  for (const session of sessions) {
    const row = document.createElement('li');
    row.className = 'log-row';

    const instrument = document.createElement('span');
    instrument.className = 'log-instrument';
    instrument.textContent = session.instrument;

    const duration = document.createElement('span');
    duration.className = 'log-duration';
    duration.textContent = formatDuration(Number(session.seconds) || 0);

    const meta = document.createElement('span');
    meta.className = 'log-meta';
    meta.textContent = `${session.bpm} BPM`;

    const date = document.createElement('time');
    date.className = 'log-date';
    date.dateTime = session.createdAt;
    date.textContent = formatDate(session.createdAt);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'icon-btn';
    remove.dataset.id = session.id;
    remove.setAttribute('aria-label', `Delete ${session.instrument} session`);
    remove.textContent = '✕';

    row.append(instrument, duration, meta, date, remove);
    logList.append(row);
  }

  renderStats();
}

logList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;

  removeSession(button.dataset.id);
  renderLog();
});

// --- Init -----------------------------------------------------------------
renderLog();
updateTimerUI();
