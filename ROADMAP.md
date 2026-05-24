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

## Phase 2 — Native iOS App & Data (Mid-term)

Ship on the App Store while deepening the data layer across all platforms.

- [ ] Native iOS app (Swift / SwiftUI) — iOS-first, Android to follow
- [ ] Native push notifications for session reminders (reliable delivery, even when app is closed)
- [ ] Calendar export — one-tap add to Apple Calendar / Google Calendar (.ics)
- [ ] Driver and constructor standings table
- [ ] Results history — past race outcomes once sessions complete
- [ ] Favourite drivers / teams — highlight their stats across views
- [ ] Weather forecast for race weekend location
- [ ] Live session status — flag state, safety car, session phase (via public F1 data feeds)
- [ ] Apple Watch complication — next session time at a glance

---

## Phase 3 — Social & Community (Long-term)

Features that create a reason to return and share, accessible via link on any platform.

- [ ] User accounts — lightweight sign-in (Apple / Google) to sync preferences across devices
- [ ] Shareable race card links — send a cinema card to a friend, opens in browser or app
- [ ] Prediction game — pick the top 3 before each race, leaderboard among friends
- [ ] Watch party rooms — shared countdown with chat, join by link during a race weekend
- [ ] Race recaps — short auto-generated summary card after each race, shareable to Instagram / WhatsApp

---

## Phase 4 — Platform Expansion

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
