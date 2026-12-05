// Small wrapper around localStorage so the app has one place to read and write data.

const SESSIONS_KEY = 'practice-room.sessions.v1';
const SETTINGS_KEY = 'practice-room.settings.v1';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode, quota). The app keeps working for this session.
  }
}

export function loadSessions() {
  const sessions = read(SESSIONS_KEY, []);
  return Array.isArray(sessions) ? sessions : [];
}

export function addSession(session) {
  const sessions = [session, ...loadSessions()];
  write(SESSIONS_KEY, sessions);
  return sessions;
}

export function removeSession(id) {
  const sessions = loadSessions().filter((session) => session.id !== id);
  write(SESSIONS_KEY, sessions);
  return sessions;
}

export function loadSettings() {
  const defaults = { instrument: 'Piano', bpm: 90, beats: 4 };
  return { ...defaults, ...read(SETTINGS_KEY, {}) };
}

export function saveSettings(settings) {
  write(SETTINGS_KEY, settings);
}
