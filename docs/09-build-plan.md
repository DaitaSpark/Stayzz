# 09 — Build Plan (copy-paste prompts for Claude Code)

Run these **one at a time** in Claude Code inside the project folder. After each phase: run the app, click through, then continue. Each prompt assumes Claude has read `CLAUDE.md` and `/docs`.

Estimated total: 8 phases. Phases 0–5 produce the full demo; 6–7 are polish.

---

## Phase 0 — Scaffold & foundations
```
Read CLAUDE.md and every file in /docs in order. Then scaffold the project:
- Vite + React + TypeScript (strict), Tailwind, React Router v6, Zustand (with persist), lucide-react, framer-motion. ESLint + Prettier.
- Add the design tokens, fonts (Bricolage Grotesque + Inter via Google Fonts link), and type scale from docs/08-design-system.md into tailwind.config and src/styles/index.css.
- Build AppShell (phone-width column centered on desktop), TopBar, TabBar with the raised center Report FAB, and placeholder screens for every route in docs/03-information-architecture.md.
- Add Button, IconButton, Logo, Skeleton, Toast/useToast, BottomSheet.
- Create docs/DECISIONS.md.
- Create render.yaml at the project root exactly as shown in docs/12-deployment-render.md (static site, SPA rewrite to /index.html), plus a .gitignore for node_modules and dist.
Stop when every route renders a placeholder and npm run build passes. Summarize.
```

## Phase 1 — Data layer & mock world
```
Implement docs/07-data-model-and-mock-data.md:
- src/data/types.ts (all types), src/data/seed/ (cities, hotels with layouts, tag library from docs/05-report-flow.md, badges, levels).
- src/lib/rng.ts (mulberry32) and src/data/generator.ts generating rooms, reports, users, confirmations, tips deterministically, including the realistic patterns AND the exact hero rooms listed.
- src/data/scoring.ts as pure functions (recency weight, room score, dominant verdict, lens scores, tag status, summary line, hotel score, trend). Add a small Vitest test file covering the scoring rules.
- src/data/repo.ts implementing the full Repository API with 150–400ms fake latency, merging localStorage user data over the seed.
- src/store/userStore.ts (Zustand persist) for the current user per the seed.
Add a temporary /debug route that prints counts (cities, hotels, rooms, reports) and the hero rooms' scores so we can verify. Summarize the numbers.
```

## Phase 2 — Browse: Explore, Search, City, Hotel (Overview + Rooms)
```
Build the display components from docs/06-components.md that these screens need (ScoreRing, VerdictBadge, VerdictBar, TagChip, CityCard, HotelCard, RoomCard, ReportCard compact, EmptyState, SearchInput, SegmentedControl, ChipGroup, Tabs).
Then implement screens S1 Explore, S2 Search, S3 City (list view only), and S4 Hotel with Overview and Rooms tabs exactly per docs/04-screens.md, including loading skeletons, empty states, sort and filters, and "Be the first to report" for unknown room numbers.
Demo path: Explore → Las Vegas → The Meridian Tower → Rooms → 2231.
```

## Phase 3 — Room detail, reports, compare, saved
```
Implement S5 Room, S6 All reports, S7 Compare, S8 Saved per docs/04-screens.md:
- Room hero, facts row, Good/Bad/Ugly columns, CategoryBar (priorities first with ★), Sparkline trend with annotation, placeholder photo grid + lightbox, RequestScriptCard (copy, mailto, tone toggle), Similar rooms, latest reports, sticky "Report this room" bar.
- ConfirmSheet micro-flow on tag chips (Still true / Fixed now / Didn't notice), one per user per tag, updates counts + score immediately, toast "+5 pts".
- Save (♥) rooms and hotels; CompareTray + Compare screen (max 3).
Verify hero rooms 2214, 2231 and 1108 look exactly as the spec describes.
```

## Phase 4 — Floor Map (signature feature)
```
Implement the Hotel "Floor Map" tab per docs/04-screens.md and docs/06-components.md: FloorPicker with average dots, LensSelector, FloorPlan (two rows of RoomTiles around a corridor with elevator/ice/stairs/housekeeping icons from the hotel layout and side labels), MapLegend, RoomPreviewSheet. Support the /hotel/:hotelId/floor/:floor deep link and the user's priority as default lens. Must be keyboard navigable (arrow keys move between tiles) and readable on a 360px-wide screen (horizontal scroll if needed, never tiny text).
Demo path: Meridian Tower → Floor Map → floor 22 → 2214 is red, 2231 is green; switch lens to Noise.
```

## Phase 5 — Report flow, points, badges, profile, activity
```
Implement docs/05-report-flow.md end-to-end: all 7 steps with StepProgress, validation, autosaved drafts, "Others said…" agree chips, optional steps with Skip, photo picker (resize to ≤800px), review with points breakdown, submit via repo.submitReport, and the Success screen with confetti, points count-up, level-up and badge unlock cards.
Then implement S9 Activity, S10 Me (levels, points, badges cabinet, my reports with Live/Scheduled/Draft), and S11 Settings (priorities, reduce motion, units, reset demo data with confirm).
After submitting a report on 2214, the Room page must show the new report first and an updated score.
```

## Phase 6 — Onboarding, map view, polish
```
Add S0 Onboarding (3 cards + priorities picker, first launch only), the City Map view with react-leaflet (OSM tiles, pins colored by score, bottom-sheet HotelCard), S12 404, the "Demo mode" banner, Tips tab (list + add tip sheet), hotel Activity tab, and Framer Motion moments from docs/08-design-system.md (respect Reduce Motion). Add PWA manifest + icons so it can be "Added to Home Screen" on a phone.
```

## Phase 7 — QA pass
```
Go through docs/10-acceptance-criteria.md item by item. Fix anything failing. Run an accessibility pass (focus rings, aria-labels, color-not-alone, contrast). Test at 360px, 390px, 430px and desktop widths. Then write a short DEMO.md with a 2-minute click-through script for showing the app to a partner.
```

---

## Tips for running this in VS Code
- If a phase gets long, tell Claude: "Pause, summarize progress, and list what's left in this phase."
- If the output drifts from the spec: "Re-read docs/04-screens.md section S5 and align the Room screen to it."
- To try it on your phone: `npm run dev -- --host`, then open the Network URL on your phone (same Wi‑Fi).
- To share with your friend: push to GitHub and let Render deploy it — see `docs/12-deployment-render.md`. Every `git push` to `main` updates the live link.
