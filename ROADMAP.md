# Apex — Product Roadmap & Future Plans

> Primary platform: **mobile browser**. All features should work without app installation.

---

## Phase 1 — Polish & Core UX (Short-term)

Refinements to the current feature set before expanding scope.

- [ ] Multilingual support (language switcher already stubbed in settings)
- [ ] Persist user preferences (theme, timezone, clock format) via localStorage
- [ ] Animated session countdown timer on the Next tab
- [ ] Swipe gestures between tabs (touch-native navigation)
- [ ] "Add to Home Screen" prompt — PWA manifest so it feels like an installed app
- [ ] Offline support via Service Worker — works without signal at the circuit
- [ ] Share a race card as an image via the native mobile Share API
- [ ] Mobile-optimised touch targets and tap feedback throughout

---

## Phase 2 — Data & Personalisation (Mid-term)

Richer content and user-specific features, all accessible from mobile browser.

- [ ] Browser push notifications for upcoming sessions (no app required on modern iOS/Android)
- [ ] Calendar export — one-tap add to Apple Calendar / Google Calendar (.ics)
- [ ] Driver and constructor standings table
- [ ] Results history — past race outcomes once sessions complete
- [ ] Favourite drivers / teams — highlight their stats on race cards
- [ ] Weather forecast for race weekend location
- [ ] Live session status — flag state, safety car, session phase (via public F1 data feeds)
- [ ] Track facts and circuit history on the cinema card

---

## Phase 3 — Social & Community (Long-term)

Features that create a reason to return and share, shareable via link (no install needed).

- [ ] User accounts — lightweight sign-in (Google / Apple) to sync preferences across phones
- [ ] Shareable race card links — send a cinema card to a friend, opens in their mobile browser
- [ ] Prediction game — pick the top 3 before each race, leaderboard among friends via share link
- [ ] Watch party rooms — shared countdown with chat, join by link during a race weekend
- [ ] Race recaps — short auto-generated summary card after each race, shareable to Instagram/WhatsApp

---

## Phase 4 — Native Apps (Later, if warranted)

Only once the mobile web audience is proven. Native adds push reliability and home screen presence, but the web version comes first.

- [ ] Progressive Web App (PWA) — installable from browser, no App Store needed
- [ ] Native iOS app (React Native)
- [ ] Native Android app
- [ ] Apple Watch complication — next session time at a glance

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
