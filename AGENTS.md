# AGENTS.md

## What this project is

Static site: plain HTML, CSS and JavaScript. No framework, no build step. `index.html` loads native ES modules from `js/`.

## Running

- Sandbox / dev: `docker compose -f docker-compose.base44.yml up -d` serves the site on host port 3000 with `live-server` (installed at container start, watches `index.html`, `css/` and `js/`).
- Without Docker: `npm install && npm run dev` (also port 3000).
- Editing files is enough — `live-server` reloads the page automatically. No build or restart needed.

## Notes

- Metronome audio needs a user gesture before the browser will play sound; it is started from the metronome button, so automation must click it.
- Practice sessions and settings live in browser `localStorage` (`practice-room.sessions.v1`, `practice-room.settings.v1`). There is no backend or database, so nothing is shared between browsers.
- To verify a change: open `/`, start the metronome (beat dots advance), start the timer, save a session and confirm it appears in the log and stats, then delete it and confirm the stats drop.
