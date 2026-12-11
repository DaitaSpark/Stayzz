# CLAUDE.md — Standing instructions for building Stayzz

You are building the **customer-facing UI prototype** for Stayzz, a crowd-sourced hotel-room intelligence app ("Waze for hotel rooms").

## Read first
Before writing any code, read every file in `/docs` in numeric order. They are the source of truth. If something is ambiguous, prefer the simplest interpretation that keeps the demo convincing, and note the decision in `docs/DECISIONS.md` (create it if missing).

## Golden rules
1. **UI only. No real backend.** All data comes from local mock data (`src/data/`) and user actions persist to `localStorage` through one repository module (`src/data/repo.ts`). Design that module so it can later be swapped for a real API without touching components.
2. **Mobile-first.** Design for a 390×844 viewport first. On desktop, center the app in a phone-width column (max-width 480px) with a soft background — it should look like a phone app in the browser.
3. **Build in phases.** Follow `docs/09-build-plan.md`. Finish a phase, make sure `npm run build` passes with zero TypeScript errors, then stop and summarize what changed.
4. **Fictional data only.** Never use real hotel brands, real hotel names, or real people. Cities are real; hotels are invented.
5. **Guest safety is a product rule.** Never display that someone is *currently* in a room. Reports show stay month/year only, never exact dates, never live occupancy. (See `docs/01-product-vision.md` → Safety.)
6. **Accessibility.** Every interactive element is keyboard reachable, has a visible focus ring, and has an accessible name. Never rely on color alone: Good / Bad / Ugly always pair color with an icon and a label.

## Tech stack (do not substitute without asking)
- **Vite + React 18 + TypeScript** (strict mode)
- **Tailwind CSS** for styling, with design tokens from `docs/08-design-system.md` in `tailwind.config`
- **React Router v6** for routing
- **Zustand** for app state (user, saved rooms, drafts), persisted to localStorage
- **lucide-react** for icons
- **Vitest** (dev only) for scoring unit tests
- **Framer Motion** for the few motion moments called out in the design system
- **Leaflet + react-leaflet** for the optional map view (Phase 6 only)
- No component library (no MUI/Chakra). Build the small set of components in `docs/06-components.md`.

## Code conventions
- Folder layout:
  ```
  src/
    app/          router, layout shell, providers
    screens/      one folder per screen (ExploreScreen, HotelScreen, …)
    components/   shared UI from docs/06-components.md
    data/         types.ts, seed/*.ts, generator.ts, repo.ts, scoring.ts
    store/        zustand stores
    lib/          helpers (formatting, time-ago, rng)
    styles/       index.css (Tailwind layers, fonts)
  ```
- Function components + hooks only. Components under ~150 lines; split when larger.
- Name files after the component (`RoomCard.tsx`). Co-locate small sub-components.
- All scoring logic lives in `src/data/scoring.ts` and is unit-testable (pure functions).
- Mock data generation must be **deterministic** (seeded RNG) so every reload shows the same world.
- Fake network latency in `repo.ts` (150–400ms) so loading skeletons are visible.

## When you finish each phase
- Run `npm run build` and `npm run lint`.
- List: files created/changed, anything skipped, and the exact steps to demo the new feature.
