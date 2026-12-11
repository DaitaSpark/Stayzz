# Decisions Log

Calls made where the spec was ambiguous or contradicted itself. The docs have been updated to match, so this file explains *why*. Newest at the bottom.

---

## D1 — The Lakeview Ashby has 32 rooms per floor (was 28)
**Problem:** Hero room **1731** is index 31, but the hotel had only 28 rooms per floor.
**Decision:** `roomsPerFloor: 32` for The Lakeview Ashby. All Chicago hero rooms (1731, 0907, 1219) are now valid.

## D2 — Unreported demo room is **1626**, not 1650
**Problem:** J9 searches Meridian room **1650** (index 50), but the Meridian has 36 rooms per floor, so step 2 of the report flow would reject it as invalid.
**Decision:** Use **1626** in every doc. The generator keeps it **guaranteed unreported** (a `reservedEmptyRoomIds` list), so the "Be the first (+50 pts)" path always works.

## D3 — Hotel sides carry a view type and a street side
**Problem:** `sides` was two free-text labels, but each room needs a `ViewType`, and the rules ("street side", "odd side gets parking view") had no field to read from.
**Decision:**
```ts
sides: {
  even: { label: string; view: ViewType };   // e.g. { label: 'Mountain side', view: 'mountain' }
  odd:  { label: string; view: ViewType };   // e.g. { label: 'Strip side',    view: 'strip' }
  street: 'even' | 'odd';                    // side facing street/parking
}
```
`ViewType` gains `'mountain'`. Lake, ocean and bay sides use `'water'`.
Generator rules: a room's view = its side's view. On the **street side**, floors ≤ 5 get *Street noise* and the lowest 3 floors get `parking` or `wall` view.

## D4 — Which side faces which way in the hero hotels
**Problem:** The hero rooms contradicted the parity rule: 2231 (odd) had a Strip view while Strip was even; 1731 (odd) had a water view while Lake was even; 0412 (even) had a parking view while parking was odd-only.
**Decision:** Flip the sides so the rules produce the hero rooms naturally, with no special cases:
- **The Meridian Tower:** odd = Strip side (`strip`), even = Mountain side (`mountain`), street = even. → 2231 Strip view ✓, 0412 on floor 4 on the street side → street noise + parking view ✓, 2214 = Mountain view.
- **The Lakeview Ashby:** odd = Lake side (`water`), even = City side (`city`), street = even. → 1731 water view ✓.

Copy updated: the tips example now says "odd-numbered room above floor 20 — Strip view", and the 2214 facts row says "Mountain view".

## D5 — Corner rooms are a config flag, not geometry
**Problem:** The example `cornerRooms: [1,2,35,36]` excluded 2231, yet 2231 is "a corner room" and floor insights say "rooms ending in 31–34 are corners".
**Decision:** The Meridian uses `cornerRooms: [1, 2, 31, 32, 33, 34]` (the tower has a jog near the far end). The floor plan is **stylized**: corner rooms get a small corner marker on their tile and are not placed geometrically. Other hotels use their row ends.

## D6 — When a submitted report goes live
**Problem:** Safety copy says "goes live after your checkout", but Phase 5 requires the room page to show the new report and score immediately.
**Decision:**
- If the stay is **in the past** (the normal case) → `status: 'live'` right away; it counts toward the score.
- If the user chose **"I'm staying here now"** or is reporting on their active `upcomingStay` → `status: 'scheduled'`. It shows in *My reports* with a "Scheduled after checkout" pill, does **not** affect scores or appear publicly, and flips to `live` once `checkOut` has passed (checked on app load).
- Stay month is still the only date shown publicly.

## D7 — Map lens when a priority has no lens
**Problem:** Priorities can be Bathroom, Wi-Fi or Space, but the map can only color by Overall, Noise, View, Cleanliness, Climate or Bed.
**Decision:** The default lens = the user's **first priority that has a lens**; otherwise **Overall**. The list of lenses stays the same.

## D8 — Onboarding chip labels map to categories
Quiet → `noise`, Clean → `cleanliness`, Wi-Fi → `wifi`; the others map by name. The friendly labels appear only in onboarding; everywhere else uses the category names.

## D9 — Accessible verdict colors (WCAG AA)
**Problem:** White text on `good` (3.31:1) and `ugly` (4.10:1), verdict colors on their soft backgrounds (2.1–3.5:1) and `ink-3` text (3.46:1) all fail the 4.5:1 AA minimum for normal text.
**Decision:** Add darker text shades and adjust `ink-3`:

| Token | Hex | Contrast |
|---|---|---|
| `good-ink` | `#0A7A50` | 5.37 on white · 4.78 on `good-soft` |
| `ugly-ink` | `#C42D45` | 5.51 on white · 4.64 on `ugly-soft` |
| `bad-ink` | `#8A5A00` | 5.93 on white · 5.34 on `bad-soft` |
| `ink-3` | `#6E6A8A` (was `#8A87A3`) | 5.13 on white · 4.73 on `canvas` |

Usage: `good` / `bad` / `ugly` stay as **fills** for big surfaces, map tiles, icons, rings and bars. **Small text** and **filled pills/buttons with white text** use the `-ink` shades. Text on `-soft` backgrounds uses the `-ink` shade. Text on `bad` stays `ink` (7.79:1).

## D10 — Who owns which saved data
**Problem:** CLAUDE.md says user actions are saved through `repo.ts`, but also says to use Zustand persistence for the user, saved rooms and drafts.
**Decision:**
- **`repo.ts`** owns *world* data: reports, confirmations, tips, helpful votes (`stayzz:v1:world:*`). This is what a real API will replace.
- **Zustand `userStore`** owns the *profile*: points, badges, priorities, saved/compare/recent IDs, upcoming stay, report drafts, settings (`stayzz:v1:user`).
- `repo.submitReport` / `confirmTag` take the current user snapshot and **return** `pointsEarned`, `newBadges` and `levelUp`; the store applies them. Points have exactly one source of truth.
- `resetDemo()` clears both namespaces and reseeds.

## D11 — Vitest is allowed
Phase 1 asks for scoring unit tests, and Vitest is the natural fit with Vite. It's a dev dependency only and is not part of the app bundle.

## D12 — Scoring is computed lazily
About 18 hotels × ~25 floors × ~30 rooms ≈ 13k rooms and ~15–20k reports. The world (rooms, reports) is generated once at startup. **Room summaries are computed per hotel on first access and cached**, then invalidated for a room when the user adds a report or confirmation. City and hotel stats are cached the same way.

## D13 — Points breakdown is always computed
"85 pts" in the docs is illustrative. The review step and Success screen always show the real total from the formula. Agreeing with an "Others said…" tag in step 4 counts as a *Still true* confirmation (+5 each, **max 5 per report**) and appears as its own line in the breakdown.

## D14 — External dependencies need a network connection
Google Fonts and the OpenStreetMap tiles (Phase 6) load from the internet. The font stacks fall back to system fonts, and the map shows a friendly message if tiles fail to load. Everything else works offline.

## D15 — Low-confidence label
Rooms with fewer than 3 reports show a small "Low confidence" caption under the score in the room hero and preview sheet. Medium and high confidence show nothing extra.

## D16 — Deploy after Phase 0
Render needs `package.json`, a working build and `render.yaml`, which Phase 0 creates. So the Render Blueprint is connected after the first Phase 0 push, not before.

## D17 — Tab bar visibility
The tab bar shows on browse screens (Explore, Search, City, Hotel, Saved, Activity, Me, Settings). It is **hidden** in the Report flow and Onboarding (per spec), and also on Room and Compare pages, which have their own sticky bottom action bar ("Report this room" / "Copy request"). Stacking two bottom bars would crowd a 390px screen.

## D18 — Stack versions
React 18, React Router 6, Zustand 4, Framer Motion 11, Tailwind **3** (the spec uses `tailwind.config`; Tailwind 4 drops it), Vite 6, Vitest 3, ESLint 9 flat config. Screens are lazy-loaded per route so the first load stays small. Render builds with Node 20 (set in `render.yaml`).

## D19 — Settings in their own store
Preferences (units, show photos, reduce motion, onboarded, demo-banner dismissed) live in `settingsStore` (`stayzz:v1:settings`), separate from the user profile, so "Reset demo data" can choose whether to keep them. Reset clears everything except `onboarded`.

## D20 — The displayed verdict follows the score band
`dominantVerdict()` is implemented and tested exactly as specified (weighted counts, ties go to the worse verdict). But the **verdict badge shown in the UI is the score's band** (75+ Good, 45–74 Bad, <45 Ugly). Otherwise a room could show a GOOD badge next to an amber 68 ring. Color, number and label always agree.

## D21 — World dates are relative to today
The seeded RNG fixes everything structural (rooms, verdicts, tags, authors, counts). Dates are generated as "N days before today", so the demo always looks fresh ("Last reported 3 weeks ago") whatever day it's opened. Same day → identical world; across days the structure is identical and only absolute dates shift.

## D22 — Data model additions
- `HotelLayout.housekeepingNear` (the floor plan needs a housekeeping icon position).
- `Report.publishAfter` (checkout date for scheduled reports) and `Report.customTags` ("+ Something else").
- `RoomSummary.trendNote`, `confidence`, `hasPhotos`; `TagStat.stillTrue` and `likelyFixed`.
- Seed "me" reports: the live one is a 1108 report (so "3 guests confirmed your report on Room 1108" makes sense); the scheduled one is Lakeview 1504, publishing 2 days from today.

## D23 — Rooms tab lists reported rooms; search finds any room
The Rooms tab lists rooms with ≥1 report (listing 1,000 empty tiles adds noise; the Floor Map shows everything). Searching a number also matches unreported rooms, and a valid-but-empty room shows "Be the first". A number that isn't on the hotel's layout says so and gives the valid ranges.

## D24 — Hero room score targets
The hero rooms are handcrafted and covered by `src/data/world.test.ts`. Current values: 2214 = 17 (Ugly, 23 reports), 2231 = 94, 1108 climbs 37 → 83 with "AC broken fixed?" note, 0412 = 8, 1731 = 97 (see D25), 0907 = 60, 1219 = 17. They are within a few points of the "~" targets in docs/07; the test fails if they drift out of their bands.

## D25 — Confidence-weighted ranking and hero prominence
- **Ranking ≠ display.** Lists sort by `rankScore()`, which pulls small samples toward a neutral 60 (k = 6), so a "100" from 2 reports doesn't outrank a "94" from 17. The ring always shows the real score. "Best for you" applies the same weighting to the priority part.
- **Demo tuning.** In the two hero hotels (Meridian, Lakeview), generated rooms are capped at 6 reports and slightly lower quality, so the handcrafted rooms (2231, 1731) lead "Best rooms" and the Rooms list, and 2214/0412/1219 lead "Rooms to avoid" — exactly the demo story. Other hotels are untouched. Lakeview 1731 now scores 97 (target "~91"), still clearly Good.

## D26 — Phase 2 UI notes
- The Explore search bar is a link to `/search` (focuses the real input there), not a second input.
- City "Map" toggle is present; the Leaflet map lands in Phase 6 (shows a friendly placeholder until then).
- Rooms tab: verdict chips inline; floor range / type / view / photos in a Filters sheet with an active count. 25 rooms per page with "Show more".
- Hotel tab state lives in `?tab=`; `/hotel/:id/floor/:n` opens the Floor Map tab.

## D27 — Room page details
- **Good / Bad / Ugly columns:** positive tags always go under *The Good*; negative tags go under *The Bad* or *The Ugly*, whichever verdict mentions them more (ties → Ugly). This keeps "Comfy bed" in Good even on an Ugly room like 2214.
- **Request script mode:** Good rooms (and unreported rooms) get "Ask for this room"; Bad/Ugly rooms get "Ask to avoid". The check-in date comes from the user's upcoming stay if it's at the same hotel.
- **Confirm sheet:** for positive tags the second button reads "Not anymore", for negative tags "Fixed now". "Didn't notice" just closes (nothing stored).
- **Compare:** rows with a numeric value highlight the single best cell (green tint **and** a "★ best" label — not color alone). The bottom CTA copies a polite request for the confidence-weighted best room.
- **Report timestamps:** report cards show only "Stayed Mon YYYY" — never when the report was posted — so a fresh post can't hint that someone just left a room.

## D28 — Floor plan wraps into bands
A 36-room floor is 18 columns, about 1,100px wide, so on a phone only a third was visible and 2214/2231 were off-screen. The corridor now **wraps into stacked bands** sized to the screen (5 columns at 390px, more on wider screens). Each band keeps the spec's shape: odd rooms on top, corridor with amenity icons, even rooms below. The whole floor reads at a glance with no horizontal scrolling and no tiny text (tiles stay 56×60 with 13px bold numbers).
- Keyboard: ←/→ move along a row (wrapping across bands), ↑/↓ cross the corridor then jump to the next/previous band, Home/End jump to the first/last room. Roving tabindex means one Tab stop for the whole plan.
- Tiles use the AA-safe `good-ink` / `ugly-ink` fills because they carry white text (D9). Each tile pairs color with a verdict icon and has a full accessible name ("Room 2214, Ugly, overall score 17").
- Corner rooms get a small ◻ marker; the legend line explains it.
- The default floor is the hotel's best-room floor (22 for the Meridian). Changing floors updates the URL to `/hotel/:id/floor/:n`, so any floor can be deep-linked.

## D29 — Phase 5 report flow & profile
- **Entry params:** `/report?roomId=` → step 3; `?hotelId=&room=` → step 3; `?hotelId=` → step 2; `?hotelId=&stay=1` (new "Report this stay" link on the Upcoming-stay card) → step 2 with "I'm staying here now" checked. No params resumes the autosaved draft at its first incomplete step.
- **Drafts:** every change autosaves to `userStore.draft`. ✕ with a hotel chosen opens *Save draft / Discard / Keep editing*. Saved drafts appear under My reports → Drafts (Resume / Delete) and as a "Draft" row on Me.
- **Agree-only is valid:** step 4 passes with only "Others said" agrees (they become tags on the report plus confirmations).
- **Room validation** uses the hotel layout (floor range, rooms-per-floor) via `steps/validation.ts`.
- **Notifications unread dot:** AppShell loads notification ids on start and on every repo change; opening Activity → For you marks all read and labels items that were new on arrival.
- **Reset demo data** lives in one `ResetDemoSheet` used by Me and Settings; it also resets activity read state and recent searches, and keeps onboarding done (D19).

## D30 — Phase 6 polish
- **Onboarding gate:** AppShell redirects to `/onboarding` until `settings.onboarded` is true, remembering the deep link (e.g. a shared room) and returning there after "Start exploring". `?replay=1` (Me → How Stayzz works, Settings → Replay onboarding) goes back when done. Cards swipe (drag) or use Next/dots; Skip jumps to the priorities picker.
- **City map:** react-leaflet with OSM tiles (attribution shown). The map chunk is lazy-loaded so Leaflet (≈155 kB) only downloads when the Map toggle is used. Pins show the score number on a band color, with a Good/Bad/Ugly legend (icon + label), so color is never the only cue. Markers are keyboard-focusable and titled. The map wrapper is `isolate` so Leaflet's z-indexes never cover bottom sheets.
- **Demo banner** shows above tab-bar screens until dismissed (persisted in settings; Reset demo data does not bring it back).
- **Tips:** sorted by upvotes; one "Helpful" vote per tip, and you can't vote on your own. Posting is +10 pts and unlocks Tipster.
- **Hotel activity** shows relative *posting* time only ("Posted 3 days ago"). Scheduled reports stay hidden until checkout, so the feed never implies who is in a room now.
- **Motion:** the step-change slide (24px + fade, 200ms) was added to the report flow. The other moments in docs/08 (verdict select, sheet spring, score ring, confetti/count-up, toast) were already in place. All honor Reduce Motion.
- **PWA:** `manifest.webmanifest` plus 192/512/maskable PNG icons and an apple-touch-icon, standalone display. There is no service worker, since an offline cache isn't needed for a demo and would make Render deploys stale. Add to Home Screen still works on iOS and Android.

## D31 — Phase 7 QA fixes
- **Headings:** `TopBar` titles are no longer `h1`s by default (hero screens already have one). The new `heading` prop makes the bar the page's `h1` on Compare and Room reports. Card titles and verdict columns moved from h3 to h2 so heading levels never skip.
- **Contrast:** avatar colors switched to darker shades (all ≥ 4.5:1 with white initials). Tag-chip counts no longer use `opacity-80`.
- **Landmarks:** the demo banner is now an `<aside aria-label="Demo notice">`. The horizontally scrolling Room facts strip is focusable, so keyboard users can scroll it.
- The Explore search link has an explicit accessible name.
- **Removed the temporary `/debug` data screen** (Phase 1 sanity check), so the demo has no developer pages.

## D32 — Visual refresh: depth & "3D" mobile look (post-Phase 7, user request)
- **Tokens** (`tailwind.config.ts`): layered `card`/`lift`/`float` shadows (top highlight, contact shadow and tinted ambient). New `raised`, `raised-sm`, `key`, `pressed`, `sunken` and `glow` shadows for tactile controls. Gradient fills `brand-grad`, `good-grad`, `bad-grad`, `ugly-grad`, `night-grad` and `surface-grad`. Gradient start colors are chosen so white text stays ≥ 4.5:1 across the whole fill (brand starts at #6556FF ≈ 4.9:1).
- **Surfaces:** the app column has a soft fixed mesh gradient. On desktop it floats on a dark aurora "stage" with a violet glow. Sticky bars, the report header/footer and sheet headers are frosted glass.
- **Navigation:** the tab bar is a floating glass dock. The Report FAB is a glossy sphere with a glow, and the active tab sits in a raised pill.
- **Controls:** buttons are raised keys that press in (`translate-y-px` plus an inset shadow). Segmented controls are a sunken track with a raised thumb. Chips, floor and lens pickers get key shadows.
- **3D moments:** floor-map tiles are extruded blocks with a glossy top and a dark lip, and they sink when pressed. Hero and gradient art get a perspective grid "floor" and a light sweep. The room hero has a band-colored glow and a pedestal shadow under the score ring. The score arc glows in its band color over a domed dial. Badges are domed medallions, and the level bar glows.
- **Motion:** interactive cards lift on hover (pointer devices only) and press in on tap. All transitions are covered by the existing reduce-motion rules.
- Re-verified after the change: axe shows 0 violations on 19 screens, the 23 scripted journey checks pass, there is no horizontal overflow at 360/390/430/1280, and the keyboard focus-ring check passes.

## D33 — "Report" renamed to "Rate" in the UI; smaller logo "zz" (user decision)
- Every user-facing "Report" action is now "Rate": the tab button, "Rate this room", "Rate this stay", "Rate another room" and "Submit rating". Submissions are called **ratings** ("My ratings", "23 ratings", "Last rated"). The reason: "Report" usually means flagging abuse, and it clashed with the Flag button on review cards.
- Code names, routes (`/report`, `/me/reports`) and storage keys are unchanged, so saved data and shared links keep working.
- Feed sentences such as "X reported thin walls in Room 2214" keep "reported", which reads naturally there.
- Wordmark: the raised italic "zz" is 72% of the "Stay" size and sits higher (it keeps its separate brand color).

## D34 — Header layout: logo on tab screens, centered titles (user decision)
- Top-level tab screens (Explore, Saved, Activity, Me) show the Stayzz logo on the left of the header. The logo links to Explore. The page title is centered, with actions on the right (Explore shows a compact "340 pts" level pill; the full level name stays in its accessible label).
- Detail screens keep the back arrow on the left with a centered title. Hero pages still keep the bar transparent until you scroll.
- The report flow keeps its own step header.
- Centering: both side slots take the width of the wider side, so the title is truly centered. If that would cut the title short (for example Room's three icons at 360px), the title sits slightly off-center instead of truncating.

## D35 — One header on every screen; outlined, tinted tab bar (user decision, replaces parts of D34)
- Every screen uses the same header: [back/close, where needed] Stayzz logo · centered title · "🏆 N pts" pill. The logo always links to Explore.
- Room and Hotel page actions (Save, Compare, Share) moved out of the header into a row under the hero, so the header stays identical everywhere.
- Search, the Rate flow and the success screen now use the standard header. The Rate step counter and progress bar sit in a sticky band below it.
- Onboarding (the first-run intro) is the one exception. It already shows the full logo and has no points yet.
- On narrow phones (≤360px), long titles truncate with "…". The full name is always shown in the hero just below.
- Tab bar: lavender fill (#E6E2FF at 95%), a 1.5px brand-violet outline at 35% and a stronger drop shadow, so it stands apart from page content. Inactive labels darkened to ink-2 for contrast.
