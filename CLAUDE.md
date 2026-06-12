# Apex — F1 Race Calendar 2026

## Project Overview

Apex is a mobile-first Progressive Web App (PWA) for the 2026 F1 season. It shows session schedules, countdown timers, sleep-impact ratings, a globe view with flight distances and race costs, driver/constructor standings, and a cinematic race card overlay. The app targets global F1 fans and is designed to feel like a native iOS app in a mobile browser.

Current stage: Phase 2 feature-complete (browser app). Live results and standings come from a self-hosted backend (separate repo, `apex-backend`). Phase 3 (native iOS) is future scope. Deployed on Vercel/Netlify from the `main` branch.

---

## Tech Stack

- **React 18** via CDN (unpkg), **Babel Standalone** for runtime JSX transpilation — no build step, no npm, no bundler
- **Google Fonts**: Geist (body), Instrument Serif (italic headings), JetBrains Mono (labels/data), Titillium Web (bold titles)
- **TopoJSON** for the globe map rendering
- **External APIs**:
  - Apex backend (self-hosted, separate `apex-backend` repo) — base URL (ending in `/apex/v1`) resolved in `config.js`; season controlled by `window.SEASON_YEAR`:
    - `GET /seasons/:year/races` — full schedule with session timestamps, sprint flags, lat/lng, timezone
    - `GET /seasons/:year/races/:round/results` — full 22-driver race classification; `position` is `"1"`–`"N"` for finishers or `"RET"`/`"DNS"`/`"DSQ"`/`"NC"` for non-classified; guard with `const isFinisher = /^\d+$/.test(r.position)`
    - `GET /seasons/:year/circuits` — dynamic circuit stats (lap records, most wins) + cost estimates in USD
    - `GET /seasons/:year/standings/drivers` — driver championship standings; `driver.nationality` is a 2-letter ISO country code (e.g. `"IT"`) — use `.toLowerCase()` for flagcdn.com URLs
    - `GET /seasons/:year/standings/constructors` — constructor championship standings
    - `GET /rates` — USD exchange rates (floating currencies via frankfurter.app, pegged currencies hardcoded)
  - BigDataCloud: reverse geocoding from lat/lng to country code — no API key required
- **PWA**: `manifest.json` + `sw.js` (Service Worker, cache version `apex-v15`)
- No TypeScript, no test runner, no linter

---

## Architecture & Structure

All source files live in the project root — there are no subdirectories.

### Load order (matters — no import system)

Plain JS globals load first, then JSX files via `type="text/babel"`:

```
utils.js          → window.U (time/sleep/timezone helpers)
tracks.js         → SVG path data for track silhouettes
circuit-stats.js  → window.CIRCUIT_STATS (static circuit facts: laps, length, corners, altitude, direction, nickname, firstGP)
i18n.js           → window.I18N, window.t()
gates.js          → window.APEX (feature gates + favourites)

ios-frame.jsx     → IOSDevice, IOSStatusBar, etc. (not currently rendered — kept for future use)
tweaks-panel.jsx  → useTweaks hook + TweaksPanel dev overlay
components.jsx    → GlassCard, BandGlyph, SleepBar, SunGlobe, TrackSilhouette
views.jsx         → NextView, SeasonView, GlobeView, CinemaOverlay, StandingsSheet, HeartIcon
app.jsx           → App, TZSheet, SettingsSheet, TopBar, TabBar — renders ReactDOM root
```

### Cross-file component sharing

JSX files can't import each other. Components needed across files are attached to `window`:

```js
Object.assign(window, { GlassCard, BandGlyph, SleepBar, StandingsSheet /* etc */ });
```

`window.LangContext` is a React context defined in `app.jsx`. All components consume it via `React.useContext(window.LangContext)`.

### State architecture

State lives in `App` (app.jsx) when it must survive tab switches, since tab views conditionally unmount:

- `tab`, `focusId`, `lang`, `tz`, `t` (tweaks) — core app state
- `races`, `circuitData`, `rates` — fetched at startup by `useAppData()`; passed as props to views
- `userPos`, `geoAsked`, `geoError`, `userCurrency` — lifted from GlobeView so location persists across tab changes
- `standingsOpen`, `standingsMode` — control the StandingsSheet overlay; `standingsMode` is `'standings'` (full list) or `'picks'` (filtered favourites)
- `resultSheet` — `{ type, data }` for the full-session results dialog, rendered at App level to avoid overflow clipping
- `showScrollTop` — drives the floating scroll-to-top button; set via `onScroll` on `#phone-scroll`

---

## Core Design Decisions

**No build step.** The app runs as static files served directly. This was a deliberate choice for fast prototyping and simple deployment. The tradeoff: Babel transpiles JSX at runtime on first load (slower), no tree-shaking, no TypeScript. Acceptable for this project's scale.

**Live schedule, results, standings, and rates.** All data comes from the `apex-backend` at startup. `useAppData()` in `app.jsx` fetches the schedule, circuit stats, and exchange rates in parallel; results and standings are fetched per-view as before. Service Worker caches all `/apex/v1/` responses after the first successful load so the app works offline on subsequent visits. `window.SEASON_YEAR` in `config.js` controls which season is fetched.

**All amounts stored in USD, converted at display time.** Cost estimates (`ticketMin/Max`, `hotelMin/Max`) come from `GET /seasons/:year/circuits`. Exchange rates come from `GET /rates`. `fmtCurrency(usdAmount, currency, rates)` in `views.jsx` converts and formats with `Intl.NumberFormat`.

**No state management library.** Plain `useState` + lifting. Simple enough that Redux/Zustand would be overkill.

**Gate-ready architecture.** `window.APEX.can()` returns `true` for all features now. The gates infrastructure exists so individual features can be locked behind a paywall later with minimal code changes.

---

## Conventions

**Race IDs:** 3-letter lowercase codes — `aus`, `chn`, `jpn`, `bhr`, `sau`, `mia`, `can`, `mon`, `esp`, `aut`, `gbr`, `bel`, `hun`, `ned`, `ita`, `spa`, `azb`, `sgp`, `usa`, `mex`, `bra`, `vgs`, `qat`, `abu`.

**Session keys:** `fp1`, `fp2`, `fp3`, `sq` (sprint qualifying), `spr` (sprint race), `qual`, `race`.

**Palette values:** `'Night'`, `'Daytime'`, `'Dusk'` — capitalized string enum, never boolean dark/light.

**i18n:** Every user-visible string goes through `window.t(key, lang)`. Never hardcode English text in component JSX. Translation keys are defined in both `en` and `zh` sections of `i18n.js`.

**localStorage keys:** `apex_lang`, `apex_tz`, `apex_prefs`, `apex_favs_drivers`, `apex_favs_constr`.

**Colour helpers:** Use `window.textOn(palette)` and `window.subTextOn(palette)` for text colours — don't hardcode `#f4ece0` or `#1c1a17` in components directly.

---

## Current State

**Built and working (Phase 1 + Phase 2):**
- Race schedule with session countdowns and sleep-impact ratings
- Cinema overlay with circuit stats (laps, length, lap record, corners, first GP, altitude, direction)
- Globe tab with TopoJSON map, flight distance from user location, and estimated race weekend costs
- Costs card with Budget / Mid-range / Premium value label (colour-coded, based on minimum ticket price)
- Season tab with auto-scroll to current race
- Race results — inline top-5 card in Next tab with "See all ›" button; full 22-driver sheet (ResultSheet) accessible via button or by tapping past session rows (race, qual, sprint, sprint-qualifying). Sprint result is dialog-only (no inline card).
- Driver and constructor standings — accessible via standings button in the TopBar from any tab; P1 entry shows a gold circle badge with a crown icon; tapping a constructor opens a detail view with a car hero image at the top (`assets/constructors/{constructorId}-img1.png`)
- Favourite drivers/teams — heart icon toggle in standings rows; favourites float to the top; "My Picks" sheet (heart button in TopBar) shows only starred drivers and constructors, each tappable to a detail view
- Finished race indicators — checkered flag SVG shown next to the race name in the Next tab title, the ribbon cards, and the Season grid tiles
- Calendar export (.ics) for any race
- Scroll-to-top floating button on Next and Season tabs (appears after scrolling 150px)
- Settings: theme (Night/Daytime/Dusk), language (EN/ZH), timezone, 24h clock, layout density, sleep impact toggle
- PWA install + offline support via Service Worker
- Swipe gestures between tabs, haptic tap feedback, "Back to Now" shortcut

**Blocked:**
- Weather forecast — pending a weather API key

**Future scope (Phase 3+):**
- Native iOS app (Swift/SwiftUI)
- Push notifications, Apple Watch complication
- Live session status, user accounts, prediction game, watch party rooms
- Expand the self-hosted backend (separate `apex-backend` repo) with more endpoints as needed

---

## Commands

No build step — serve the directory with any static file server:

```bash
npx serve .
# or
python3 -m http.server 8000
```

The Service Worker only registers on non-localhost hostnames, so SW/offline behaviour only works on a real deployed URL, not during local dev.

Deployment: push to `main` — auto-deploys via Vercel/Netlify.

When adding or significantly changing files, bump the cache version in `sw.js` (`const CACHE = 'apex-vN'`, currently `apex-v15`) and add new files to the `SHELL` array.

---

## Gotchas

**Two Spanish rounds, confusingly keyed.** `esp` = Barcelona (Circuit de Barcelona-Catalunya, round 9). `spa` = Madrid (Madring circuit, round 16). `bel` = Spa-Francorchamps. This is not a bug.

**`window.LangContext` is defined in `app.jsx` (last to load).** It's safe to reference in any component because the React tree only renders after all scripts execute. Don't move the definition to an earlier file.

**`ios-frame.jsx` is loaded but its components are not rendered.** It's dead code in the current app. Kept intentionally for potential future use (demo mode, screenshots). Don't delete it.

**`tweaks-panel.jsx` has two distinct purposes.** The `useTweaks` hook is used in `app.jsx` for all tweakable settings. The `TweaksPanel` visual overlay is a dev/prototyping tool activated via `postMessage` (`__activate_edit_mode`) — it is not the in-app settings UI. The user-facing settings are `SettingsSheet` in `app.jsx`.

**Season ribbon stops touch propagation intentionally.** The horizontally-scrollable race ribbon in the Next tab calls `e.stopPropagation()` on `touchStart`/`touchEnd` to prevent horizontal swipes from triggering the tab-switch gesture. Don't remove it — without it, scrolling the ribbon switches tabs on mobile.

**Results/standings data lag.** Results and standings only appear after races are run, so empty arrays from those endpoints early in the season are expected and not a code bug. The backend re-keys facts from Wikipedia, which fills in after each race weekend.

**Babel runtime compilation.** First page load downloads `babel.min.js` (~1MB) and transpiles all `.jsx` files. Noticeably slower than a pre-built app. This is a known tradeoff.

**New circuit = manual frontend work.** When a new circuit joins the calendar, `tracks.js` (SVG silhouette) and `circuit-stats.js` (static stats) must be updated manually. A GitHub Action (`.github/workflows/new-circuit-check.yml`) runs every Monday and opens an issue if any circuit ID in the backend `CALENDAR` is missing from `tracks.js`. Also, the frontend logs `console.warn` at startup for any fetched race ID not found in `window.TRACKS`.
