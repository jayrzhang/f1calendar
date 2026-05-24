# Apex — F1 Race Weekend Calendar 2026

A cinematic, mobile-first F1 race calendar for the 2026 season. Built with React 18, served as plain HTML with no build step.

## Features

- **Season view** — full calendar of all 24 race weekends with session times
- **Next race view** — countdown and session schedule for the upcoming grand prix
- **Globe view** — interactive world map with great-circle flight paths, zoom/pan, and estimated flight time from your location
- **Cinema mode** — full-screen immersive race card with track layout and session times
- **Settings sheet** — theme switcher (Daytime / Dusk / Night), time format, and display options
- **Timezone support** — view session times in track local time or your local timezone

## Stack

- React 18 (CDN, no build step)
- Babel Standalone (JSX in-browser transform)
- TopoJSON for the world map
- Google Fonts: Geist, Titillium Web, JetBrains Mono, Instrument Serif

## Running locally

Just open `index.html` in a browser — or serve the directory with any static file server:

```bash
npx serve .
```

## Structure

| File | Description |
|------|-------------|
| `index.html` | Entry point, fonts, global styles |
| `app.jsx` | Root app, tab routing, settings sheet |
| `views.jsx` | SeasonView, NextView, GlobeView, CinemaOverlay |
| `components.jsx` | Shared UI components (cards, badges, sleep bar) |
| `ios-frame.jsx` | iOS device frame wrapper |
| `tweaks-panel.jsx` | Tweaks/settings hook and panel |
| `races.js` | 2026 race calendar data with session timestamps |
| `tracks.js` | SVG track layout paths |
| `utils.js` | Shared utility functions |
