# Apex — Product Roadmap & Future Plans

---

## Phase 1 — Polish & Core UX (Short-term)

Refinements to the current feature set before expanding scope.

- [x] Multilingual support — English active, Simplified Chinese next (switcher already stubbed in settings)
- [x] Enrich the cinema view — total laps, track length, lap record, corner count, inaugural GP year, all-time race wins leader at the circuit; presented in a cinematic layout
- [x] Persist user preferences (theme, timezone, clock format) via localStorage
- [x] Animated session countdown timer on the Next tab
- [x] Swipe gestures between tabs for touch-native navigation
- [x] PWA manifest + "Add to Home Screen" prompt so the app installs like a native one
- [x] Service Worker for offline access — useful when at the circuit with poor signal
- [x] Share a race card as an image via the native Web Share API
- [x] Mobile-optimised touch targets and haptic-style tap feedback throughout
- [x] "Back to now" shortcut — quickly jump to the ongoing or next upcoming race when browsing other rounds

---

## Phase 2 — Browser App Features (Mid-term)

Deepen the data layer and add power-user features, all accessible without installing anything.

- [x] Paywall readiness — gate-ready architecture so premium features can be locked behind a subscription with minimal code changes; all gates open for now
- [x] Globe tab cost layer — alongside flight distance, surface estimated race weekend costs: average ticket price (3-day) and hotel rates for race week
- [x] Season tab auto-scroll — on tab entry, scroll the season list to bring the currently selected race into view
- [x] Calendar export — one-tap .ics download to add all sessions to Apple Calendar / Google Calendar
- [x] Driver and constructor standings table — live data from the self-hosted backend, accessible from Season tab
- [x] Results history — top-5 finishers shown in Next tab once a race is complete
- [x] Favourite drivers / teams — star any driver or constructor in the standings; favourites float to the top and persist across sessions
- [x] Costs card — shown only after location is shared, prices auto-converted to the user's local currency via reverse geocoding
- [x] Costs card — display a low–high price range per cost type instead of a single figure
- [x] Costs card value label — tag each venue as Budget / Mid-range / Premium so the relative cost is readable at a glance without comparing numbers
- [x] Standings placement — standings button added to the TopBar so it's one tap from any tab
- [x] Scroll-to-top button — floating shortcut on Season and Next tabs to jump back to the top after scrolling deep into the content
- [x] Results and standings data source — self-hosted backend (separate `apex-backend` repo) serves live race results and standings, commercial-friendly (facts re-keyed from Wikipedia)
- [x] Live schedule — race calendar fetched from `GET /seasons/:year/races` at startup; `races.js` deleted, frontend is a pure display layer
- [x] Dynamic circuit stats — lap records, most wins, and season winner fetched from `GET /seasons/:year/circuits`; static fields (laps, length, corners, etc.) remain in `circuit-stats.js`
- [x] Live exchange rates — fetched from `GET /rates` at startup; hardcoded currency map removed; costs card always reflects current rates
- [x] Race weekend costs — ticket and hotel estimates served by the backend alongside circuit stats; `race-costs.js` deleted
- [x] Qualifying grid — top-10 shown in Next tab once the qualifying session has completed
- [x] Sprint results — shown in Next tab on sprint weekends once the sprint session has completed
- [x] Sprint qualifying grid — top-8 shown in Next tab on sprint weekends once the sprint qualifying session has completed
- [x] New-circuit reminder — GitHub Action (`.github/workflows/new-circuit-check.yml`) opens an issue when the backend calendar includes a circuit ID not yet in `tracks.js`
- [x] Season year automation — GitHub Action (`.github/workflows/bump-season.yml`) opens a draft PR on Jan 1 bumping `SEASON_YEAR`; merge manually once the backend is seeded
- [x] Favourites detail view — tap any standings row to open a detail card (position, points, wins, team, nationality); heart button in TopBar jumps straight to the first starred driver
- [x] Driver standings polish — nationality flag chip and team colour dot per driver entry
- [x] Constructor standings polish — team colour dot per constructor entry
- [x] Full race results — inline race card shows top-5 with a "See all N ›" button that opens a full bottom-sheet with all finishers and retirements
- [x] Session result dialogs — completed race/qualifying/sprint/sprint-qualifying session rows are tappable; tap opens a bottom-sheet with the full results for that session

---

## Phase 3 — Native iOS App

Bring the experience to the App Store with features that only a native app can deliver reliably.

- [ ] Native iOS app (Swift / SwiftUI) — iOS-first, Android to follow
- [ ] Native push notifications for session reminders (reliable delivery, even when app is closed)
- [ ] Apple Watch complication — next session time at a glance

---

## Phase 4 — Social & Community (Long-term)

Features that create a reason to return and share, accessible via link on any platform.

- [ ] Live session status — flag state, safety car, session phase (via public F1 data feeds)
- [ ] User accounts — lightweight sign-in (Apple / Google) to sync preferences across devices
- [ ] Shareable race card links — send a cinema card to a friend, opens in browser or app
- [ ] Prediction game — pick the top 3 before each race, leaderboard among friends
- [ ] Watch party rooms — shared countdown with chat, join by link during a race weekend
- [ ] Race recaps — short auto-generated summary card after each race, shareable to Instagram / WhatsApp
- [ ] Weather forecast for race weekend location — blocked pending weather API key
- [ ] Live cost data — replace hardcoded static estimates with real-time pricing from a travel or ticketing API for tickets, hotels, and flights
- [ ] Server-side favourites — persist starred drivers and constructors to a backend user account so preferences survive device changes; evaluate database requirements before committing to an approach

---

## Phase 5 — Platform Expansion

- [ ] Android app
- [ ] Android Wear complication

---

## Monetisation Plan

### Tier 0 — Free (always)
Core calendar, session times, globe view, themes. No account required, works instantly in mobile browser.

### Tier 1 — Apex Pro (subscription, ~$2.99 / month or $19.99 / year)
Revenue from power users who want deeper features. Payment via Stripe (mobile-browser friendly).

| Feature | Notes |
|---------|-------|
| Browser push notifications | High value — no app needed |
| Calendar export (.ics sync) | One-tap add to phone calendar |
| Prediction game | Engagement driver |
| All future premium features | Future-proofs the subscription |

### Tier 2 — Apex Team (group plan, ~$6.99 / month)
For friend groups or fan communities — shared via link, no installs needed.

| Feature | Notes |
|---------|-------|
| Everything in Pro | |
| Watch party rooms | Social stickiness |
| Shared leaderboards | Competition within the group |
| Up to 6 members | Standard family-plan model |

### Sponsorship / Brand Deals
Once there is a meaningful mobile user base:
- Travel and hotel affiliates tied to the flight-time feature (e.g. "Book flights to Melbourne")
- Gear and merchandise affiliate links (helmets, team kits)
- Sponsored "race of the week" highlight card

### One-time Purchases (optional layer)
- Alternative app themes (team livery themes)
- "Supporter" tip — no extra features, just backing the project

---

## Key Metrics to Track
- Weekly active users (mobile vs desktop split)
- "Add to Home Screen" conversion rate
- Cinema mode engagement rate
- Globe view → flight-time feature usage
- Notification opt-in rate
- Free-to-Pro conversion rate (target: 3–5%)
