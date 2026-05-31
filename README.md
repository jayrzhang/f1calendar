# Apex — F1 Race Weekend Calendar

A cinematic, mobile-first PWA for the F1 season. Built with React 18, served as plain HTML with no build step. Requires the [apex-backend](https://github.com/yourusername/apex-backend) for live data.

## Features

- **Next race view** — countdown and session schedule for the upcoming grand prix
- **Season view** — full calendar of all race weekends with session times
- **Globe view** — interactive world map with great-circle flight paths, flight time from your location, and estimated race weekend costs in local currency
- **Cinema mode** — full-screen race card with track layout, circuit stats, and lap records
- **Standings** — live driver and constructor championship standings with favourites
- **Results** — top-5 finishers shown for completed races
- **Settings** — theme (Night / Daytime / Dusk), language (EN / ZH), timezone, 24h clock, density

## Stack

- React 18 via CDN — no build step, no npm, no bundler
- Babel Standalone for in-browser JSX transpilation
- TopoJSON for the world map
- Google Fonts: Geist, Titillium Web, JetBrains Mono, Instrument Serif
- PWA: Service Worker + manifest for offline support and home screen install

## Data sources

All dynamic data comes from the [apex-backend](https://github.com/yourusername/apex-backend) at app startup:

| Endpoint | Data |
|----------|------|
| `GET /seasons/:year/races` | Full schedule — session timestamps, sprint flags, circuit metadata |
| `GET /seasons/:year/circuits` | Lap records, most wins, race weekend cost estimates |
| `GET /seasons/:year/races/:round/results` | Top-5 finishers for completed races |
| `GET /seasons/:year/standings/drivers` | Driver championship standings |
| `GET /seasons/:year/standings/constructors` | Constructor championship standings |
| `GET /rates` | USD exchange rates for cost conversion |

Static files handle what never changes: SVG track silhouettes (`tracks.js`), immutable circuit facts like lap count and altitude (`circuit-stats.js`), and UI strings (`i18n.js`).

## Running locally

Set the backend URL in `config.js`, then serve the directory with any static file server:

```bash
npx serve .
# or
python3 -m http.server 8000
```

The Service Worker only registers on non-localhost hostnames. Offline support works on deployed URLs, not during local dev.

## File structure

| File | Description |
|------|-------------|
| `index.html` | Entry point, fonts, global styles |
| `config.js` | Backend URL + `SEASON_YEAR` constant |
| `app.jsx` | Root app, data fetching, tab routing, settings sheet |
| `views.jsx` | NextView, SeasonView, GlobeView, CinemaOverlay |
| `components.jsx` | Shared UI components (cards, badges, sleep bar, standings) |
| `circuit-stats.js` | Static circuit facts (laps, length, corners, altitude, direction) |
| `tracks.js` | SVG track silhouette paths |
| `i18n.js` | EN / ZH translation strings |
| `gates.js` | Feature flags and favourites |
| `sw.js` | Service Worker — cache-first shell, network-first API with offline cache |
| `ios-frame.jsx` | iOS device frame (kept for future use, not currently rendered) |
| `tweaks-panel.jsx` | Dev settings overlay + `useTweaks` hook |

## Deployment

Push to `main` — auto-deploys via Vercel/Netlify. After changes bump `const CACHE = 'apex-vN'` in `sw.js`.
