# MI Studio

A practice studio for training a musical instrument. Log focused sessions, keep a streak, use the built-in metronome and ear trainer, and work through short lessons.

## What's inside

- **Dashboard** — streak, weekly goal, practice chart, recent sessions, and today's focus.
- **Practice** — session timer, metronome (40–220 BPM, tap tempo, time signatures), and note ear training.
- **Lessons** — ten short lessons with step-by-step progress.
- **History** — every logged session, filterable by instrument.

Practice data is stored in a small JSON file on the API service and survives restarts.

## Run it

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

Then open <http://localhost:3000>. The Vite dev server proxies `/api` to the Express API inside the compose network.

```bash
docker compose -f docker-compose.base44.yml logs -f
docker compose -f docker-compose.base44.yml down
```

The practice data lives in the `app_data` volume. Running `down -v` also deletes it.

## Stack

React 18 + Vite, Express. No external services or credentials required.
