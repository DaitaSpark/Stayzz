# 10 — Acceptance Criteria (Demo Checklist)

Tick every box before showing the app.

## Global
- [ ] Looks like a phone app at 390px; centered phone column on desktop.
- [ ] Bottom tab bar on top-level screens; hidden in the Report flow.
- [ ] Every data screen shows skeletons while loading, then content.
- [ ] Data is the same on every reload (deterministic), and user actions survive a refresh.
- [ ] "Reset demo data" restores the original world.
- [ ] No real hotel brands or real people anywhere.
- [ ] No exact stay dates or "currently in room" language anywhere — only "Stayed Mon YYYY".
- [ ] Good/Bad/Ugly always show icon + label, not just color.
- [ ] All buttons/icons have accessible names; Tab key reaches everything with a visible focus ring.

## Journeys (from docs/02)
- [ ] **J1** Explore → search "Chicago" → Lakeview Ashby → Rooms (Best first) → 1731 → Copy request → toast "Copied" → ♥ Saved appears in Saved tab.
- [ ] **J2** Meridian Tower → Overview → Rooms to avoid → 0412 shows Ugly with *Street noise*, *Parking lot view*, *Musty smell* and an "Ask to avoid" script.
- [ ] **J3** Meridian Tower → Floor Map → floor 22: 2214 is red, 2231 is green, unreported rooms are dashed grey; tapping a tile opens a preview sheet.
- [ ] **J4** Switching lens to Noise recolors tiles; legend stays correct.
- [ ] **J5** Full report flow completes in ≤ 30 seconds using taps only; Success shows points; profile points increase by the same amount.
- [ ] **J6** Tap *Ice machine ×14* on 2214 → Still true → count becomes 15 and toast "+5 pts". Doing it again is blocked ("You already confirmed this").
- [ ] **J7** Add 2231 and 2214 to compare → tray shows "Compare 2 rooms" → compare table highlights 2231 as better on Noise.
- [ ] **J8** Me shows level, progress bar, badges, my reports with status pills.
- [ ] **J9** Search room "1650" in Meridian → "Be the first" → report flow opens with hotel + room prefilled → first-report bonus shown.

## Room 1108 (recovery story)
- [ ] Sparkline climbs over the last year with an annotation.
- [ ] *AC broken* chip shows "Likely fixed" state.
- [ ] Appears in Meridian "Recently changed".

## Performance & quality
- [ ] `npm run build` with zero TS errors; `npm run lint` clean.
- [ ] Scoring unit tests pass.
- [ ] Floor map for a 36-room floor renders without lag on a mid-range phone.
- [ ] Lighthouse (mobile) Accessibility ≥ 90.
