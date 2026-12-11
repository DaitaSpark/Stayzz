# Stayzz — Customer UI Prototype (Spec Pack)

> **"Waze for hotel rooms."** Travelers crowd-source what's Good, Bad, and Ugly about specific hotel room numbers, so the next guest knows exactly which room to ask for — and which to avoid.

**Status:** all build phases (0–7) are complete. Live demo: https://stayzz-demo.onrender.com. Run it locally with `npm install && npm run dev`. The 2-minute click-through is in [DEMO.md](DEMO.md).

## Scope of this pack

| In scope (now) | Out of scope (later) |
|---|---|
| Public / customer-facing UI | Admin console, moderation tools |
| Browse cities → hotels → floors → rooms | Hotel-owner portal / responses |
| Read room intel (Good / Bad / Ugly) | Real backend, auth, database |
| Submit reports, confirm others' reports | Payments, bookings, partner APIs |
| Saved rooms, compare, profile, gamification | Real photo storage, push notifications |
| **Mock data + localStorage** so it *feels* real | Analytics, SEO, i18n |

The goal is a **clickable, convincing prototype** your friend can tap through on a phone or browser.

## How to use this pack

1. Unzip into a new folder, e.g. `~/projects/stayzz`.
2. Open the folder in VS Code.
3. Start Claude Code in that folder. It will read `CLAUDE.md` automatically.
4. Open `docs/09-build-plan.md` and paste the **Phase 0** prompt. Review, then continue phase by phase.
5. Run `npm run dev` and open the app on your phone (same Wi‑Fi) using the Network URL Vite prints.

## File map

```
stayzz/
├── README.md                     ← you are here
├── CLAUDE.md                     ← standing instructions for Claude Code
└── docs/
    ├── 01-product-vision.md      ← concept, principles, what makes it "Waze-like"
    ├── 02-personas-journeys.md   ← who uses it and the key journeys
    ├── 03-information-architecture.md ← nav, routes, sitemap
    ├── 04-screens.md             ← every screen, section by section
    ├── 05-report-flow.md         ← the core "Good / Bad / Ugly" reporting UX
    ├── 06-components.md          ← reusable component inventory + props
    ├── 07-data-model-and-mock-data.md ← TypeScript types, scoring, seed data
    ├── 08-design-system.md       ← brand, colors, type, spacing, motion
    ├── 09-build-plan.md          ← phased, copy-paste prompts for Claude Code
    ├── 10-acceptance-criteria.md ← demo checklist + QA per screen
    ├── 11-future-roadmap.md      ← admin, backend, and ideas parked for later
    ├── 12-deployment-render.md   ← GitHub → Render static site, shareable demo link
    └── DECISIONS.md              ← resolved ambiguities & spec fixes (read last)
```

## The 30-second demo story (what your friend should see)

1. Opens Stayzz → searches **"Las Vegas"**.
2. Picks a hotel → sees a **floor heat-map**: green rooms, amber rooms, red rooms.
3. Taps **Room 2214** → "Ugly: ice machine right outside, rattles all night" (confirmed by 14 guests).
4. Taps **Room 2231** → "Good: corner room, Strip view, quiet." Copies the **"Ask the front desk"** script.
5. Hits the big **Report** button → Good / Bad / Ugly → taps a few tags → submits → earns points and a badge.
