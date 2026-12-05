# Working in this repo

## Run

`docker compose -f docker-compose.base44.yml up -d --build` starts two services:

- `web` — Vite dev server on host port 3000 (the preview entry).
- `api` — Express on port 8000, reachable only inside the compose network.

Vite proxies `/api` to `http://api:8000`, so the browser stays on one origin. `npm ci` runs at container start from the committed `package-lock.json`; dependency directories are named volumes (`web_node_modules`, `api_node_modules`).

## Data

Practice data is a JSON document in the `app_data` volume (`/app/data/db.json`). It is seeded with sample sessions and lesson progress only when the file does not exist. To reset everything, remove the volume with `docker compose -f docker-compose.base44.yml down -v` — that deletes all sessions and progress.

## Verification

- `curl -s http://localhost:3000/api/state` returns the current state through the Vite proxy.
- `curl -s http://localhost:3000/` returns the app shell.
- There is no test runner; verify UI flows in the preview.

## Notes

- No external services or credentials are required.
- Audio (metronome, ear trainer) uses the browser's Web Audio API and needs a user gesture to start.
- The sandbox host has no Node runtime; run commands inside the compose services, e.g. `docker compose -f docker-compose.base44.yml exec web node -v`.
