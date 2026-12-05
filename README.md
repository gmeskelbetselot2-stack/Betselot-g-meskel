# Practice Room — Instrument Practice Trainer

A small instrument practice trainer built with plain HTML, CSS and JavaScript. No framework, no build step.

## Features

- **Metronome** — 40–200 BPM, beats per bar (2, 3, 4 or 6) with an accented downbeat, tap tempo and a visual beat indicator.
- **Practice timer** — start, pause, resume and reset a practice session.
- **Practice log** — save a finished session (instrument, length and tempo), review your history and delete entries.
- **Stats** — total practice time, number of sessions and time in the last 7 days.
- Your instrument and tempo settings are remembered between visits.

Everything is stored in the browser's `localStorage`. There is no backend, account or database.

## Project structure

```
index.html            Page markup
css/styles.css        All styles
js/app.js             UI wiring, log and stats rendering
js/metronome.js       Web Audio metronome
js/timer.js           Practice timer
js/storage.js         localStorage helpers
```

## Run locally

Any static server works. With Node installed:

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

You can also open `index.html` directly in a browser — the metronome and timer work the same.

> Browsers only allow audio after a user gesture, so the metronome starts when you press **Start metronome**.

## Notes

- Sessions are per browser. Clearing site data removes the practice log.
- The dev server (`live-server`) is a development dependency only; the app itself ships as static files.
