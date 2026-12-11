# 10 — Acceptance Criteria (Demo Checklist)

Tick every box before showing the app.

> **Phase 7 QA (all verified):** scripted Playwright journeys J1–J9, reset, persistence and 1108 checks pass; axe-core shows 0 violations across 19 screens; Lighthouse mobile scores Accessibility 100 and Best Practices 100 on 9 key screens (Performance 83–99); no horizontal overflow at 360/390/430/1280px; keyboard tab-through shows a named element with a visible ring at every stop.

## Global
- [x] Looks like a phone app at 390px; centered phone column on desktop.
- [x] Bottom tab bar on top-level screens; hidden in the Report flow.
- [x] Every data screen shows skeletons while loading, then content.
- [x] Data is the same on every reload (deterministic), and user actions survive a refresh.
- [x] "Reset demo data" restores the original world.
- [x] No real hotel brands or real people anywhere.
- [x] No exact stay dates or "currently in room" language anywhere — only "Stayed Mon YYYY".
- [x] Good/Bad/Ugly always show icon + label, not just color.
- [x] All buttons/icons have accessible names; Tab key reaches everything with a visible focus ring.

## Journeys (from docs/02)
- [x] **J1** Explore → search "Chicago" → Lakeview Ashby → Rooms (Best first) → 1731 → Copy request → toast "Copied" → ♥ Saved appears in Saved tab.
- [x] **J2** Meridian Tower → Overview → Rooms to avoid → 0412 shows Ugly with *Street noise*, *Parking lot view*, *Musty smell* and an "Ask to avoid" script.
- [x] **J3** Meridian Tower → Floor Map → floor 22: 2214 is red, 2231 is green, unreported rooms are dashed grey; tapping a tile opens a preview sheet.
- [x] **J4** Switching lens to Noise recolors tiles; legend stays correct.
- [x] **J5** Full report flow completes in ≤ 30 seconds using taps only; Success shows points; profile points increase by the same amount.
- [x] **J6** Tap *Ice machine ×14* on 2214 → Still true → count becomes 15 and toast "+5 pts". Doing it again is blocked ("You already confirmed this").
- [x] **J7** Add 2231 and 2214 to compare → tray shows "Compare 2 rooms" → compare table highlights 2231 as better on Noise.
- [x] **J8** Me shows level, progress bar, badges, my reports with status pills.
- [x] **J9** Search room "1626" in Meridian → "Be the first" → report flow opens with hotel + room prefilled → first-report bonus shown.

## Room 1108 (recovery story)
- [x] Sparkline climbs over the last year with an annotation.
- [x] *AC broken* chip shows "Likely fixed" state.
- [x] Appears in Meridian "Recently changed".

## Performance & quality
- [x] `npm run build` with zero TS errors; `npm run lint` clean.
- [x] Scoring unit tests pass.
- [x] Floor map for a 36-room floor renders without lag on a mid-range phone.
- [x] Lighthouse (mobile) Accessibility ≥ 90.
