# Apex — Product Roadmap & Future Plans

## Phase 1 — Polish & Core UX (Short-term)

Refinements to the current feature set before expanding scope.

- [ ] Multilingual support (language switcher already stubbed in settings)
- [ ] Persist user preferences (theme, timezone, clock format) via localStorage
- [ ] Animated session countdown timer on the Next tab
- [ ] Push notifications for upcoming sessions (browser Notifications API)
- [ ] Share a race card as an image (html2canvas or native Share API)
- [ ] Swipe gestures between tabs on mobile
- [ ] Offline support via Service Worker / PWA manifest

---

## Phase 2 — Data & Personalisation (Mid-term)

Richer content and user-specific features.

- [ ] Driver and constructor standings table
- [ ] Results history — past race outcomes once sessions complete
- [ ] Favourite drivers / teams — highlight their stats on race cards
- [ ] Calendar export — add sessions to Apple Calendar / Google Calendar (.ics)
- [ ] Weather forecast for race weekend location
- [ ] Live session status — flag state, safety car, session phase (via public F1 data feeds)
- [ ] Track facts and circuit history on the cinema card

---

## Phase 3 — Social & Community (Long-term)

Features that create a reason to return and share.

- [ ] User accounts — sync preferences across devices
- [ ] Prediction game — pick the top 3 before each race, leaderboard among friends
- [ ] Watch party rooms — shared countdown with chat for a race weekend
- [ ] Race recaps — short auto-generated summary card after each race
- [ ] Push a "race is starting" notification to followers when a friend enters cinema mode

---

## Phase 4 — Platform Expansion

- [ ] Native iOS app (React Native or Swift)
- [ ] Native Android app
- [ ] Apple Watch complication — next session time at a glance
- [ ] macOS menu bar widget

---

## Monetisation Plan

### Tier 0 — Free (always)
Core calendar, session times, globe view, themes. Keeps acquisition frictionless.

### Tier 1 — Apex Pro (subscription, ~$2.99 / month or $19.99 / year)
Revenue from power users who want deeper features.

| Feature | Notes |
|---------|-------|
| Calendar export (.ics sync) | High perceived value for planning |
| Push / email session reminders | Requires backend |
| Prediction game | Engagement driver |
| All future premium features | Future-proofs the subscription |

### Tier 2 — Apex Team (group plan, ~$6.99 / month)
For friend groups or small fan communities.

| Feature | Notes |
|---------|-------|
| Everything in Pro | |
| Watch party rooms | Social stickiness |
| Shared leaderboards | Competition within the group |
| Up to 6 members | Standard family-plan model |

### Sponsorship / Brand Deals
Once there is a meaningful user base:
- Gear and merchandise affiliate links (helmets, team kits)
- Sponsored "race of the week" highlight card
- Travel and hotel affiliates tied to the flight-time feature (e.g. "Book flights to Melbourne")

### One-time Purchases (optional layer)
- Icon packs / alternative app themes (team livery themes)
- "Supporter" tip — no extra features, just backing the project

---

## Key Metrics to Track
- Weekly active users (session opens per week)
- Cinema mode engagement rate
- Globe view → flight-time feature usage
- Free-to-Pro conversion rate (target: 3–5%)
- Notification opt-in rate
