# 04 — Screens (section by section)

Each screen lists: **purpose**, **layout (top → bottom)**, **interactions**, **empty / loading / error states**.
All screens show skeleton loaders while `repo.ts` fakes latency.

---

## S0. Onboarding (`/onboarding`, first launch only)
**Purpose:** Explain the idea in 10 seconds.
**Layout:** Full-screen swipeable cards with dot indicator, "Skip" top-right.
1. **"Not all rooms are equal."** Illustration: a hotel facade with one window glowing green, one red. Sub: "Same hotel. Same price. Very different night."
2. **"The Good, the Bad & the Ugly."** Three big verdict chips. Sub: "Real guests rate real room numbers."
3. **"Ask for the right room."** Phone showing a copy-able front-desk script. Sub: "Know which room to request before you check in."
**Final CTA:** "Pick my priorities" → chip selector (choose up to 3 of: Quiet, View, Clean, Bed, Bathroom, Climate, Wi‑Fi, Space — mapped to categories per DECISIONS D8) → "Start exploring".
Sets `onboarded=true` in store.

---

## S1. Explore / Home (`/`)
**Purpose:** Get to a hotel fast; make the app feel alive.
**Layout:**
1. **Header:** Stayzz wordmark (left), level pill with points (right, taps to `/me`).
2. **Greeting:** "Where are you staying?" + **search bar** (placeholder: "City, hotel, or room number"). Tapping opens `/search` with focus.
3. **"Upcoming stay" card** (only if user set one in demo; otherwise a CTA card "Add your next stay to get room tips" → bottom sheet to pick a hotel + dates).
4. **Popular cities** — horizontal scroll of city cards (photo-style gradient + city name + "{n} hotels · {m} room reports").
5. **Trending rooms** — horizontal list of `RoomCard` (compact): "🔥 Room 2231 · The Meridian Tower · Good 92".
6. **Fresh reports** — vertical feed of the 5 latest `ReportCard` (compact) across all hotels, each linking to its room.
7. **"Rooms to avoid this week"** — 3 Ugly rooms with the top Ugly tag in red text.
**Interactions:** pull-to-refresh animation (cosmetic; reshuffles trending).

---

## S2. Search (`/search?q=`)
**Layout:** Search input (autofocus) with clear ✕, then **segmented results**: Cities · Hotels · Rooms.
- Recent searches (chips) when query is empty.
- Typing a number (e.g. "2214") surfaces matching **rooms** across hotels.
- Each hotel result shows city, Stayzz score, report count.
**Empty:** "No matches for 'xyz'. Try a city like Chicago."

---

## S3. City (`/city/:cityId`)
**Layout:**
1. Hero header: city name, gradient art, stats ("12 hotels · 3,410 reports").
2. **Sort & filter bar** (sticky): Sort [Best rated · Most reports · Most improved · A–Z]; Filter chips [Price $–$$$$, Neighborhood, "Has 10+ Good rooms"].
3. **List / Map toggle** (segmented).
4. **List:** `HotelCard`s — image gradient, name, neighborhood, price tier, Stayzz score ring, mini G/B/U bar, "Best room: 2231".
5. **Map (Phase 6):** Leaflet map with hotel pins colored by score; tapping a pin opens a bottom-sheet `HotelCard`.

---

## S4. Hotel (`/hotel/:hotelId`)
**Purpose:** The heart of the app. From here everything points to a room.
**Header:** back, hotel name, actions (♥ save, share).
**Hero block:** gradient image, name, neighborhood, price tier, floors count, rooms count.
**Score strip:** Hotel Stayzz Score (0–100 ring) + `VerdictBar` (% Good / Bad / Ugly across all room reports) + "Based on 842 reports from 311 rooms".

**Tabs (sticky):** Overview · Rooms · Floor Map · Tips · Activity

### Tab: Overview
- **Best rooms** (top 3 `RoomCard`s, green accent) + "See all".
- **Rooms to avoid** (top 3, red accent).
- **What guests talk about** — tag cloud of the hotel's most-reported tags with counts, colored by sentiment.
- **Floor insights** — auto sentences, e.g. "Floors 3–6 report street noise." "Rooms ending in 31–34 are corner rooms with views." "Rooms ending in 14 are next to the ice machine." (Generated from mock data patterns.)
- **Recently changed** — "Room 1108 improved: AC fixed (3 confirmations)".

### Tab: Rooms
- Search box "Find a room number".
- Sort: Best for you (uses priorities) · Highest score · Lowest score · Most reports · Recently reported.
- Filter chips: Verdict (Good/Bad/Ugly), Floor range, Room type (King, Double Queen, Suite, Accessible), View (City, Water, Pool, Courtyard, Wall), Has photos.
- List of `RoomCard`s (full).
- If search finds no match → `EmptyState` "No reports for Room 1626 yet — be the first" → `/report?hotelId=…&room=1626`.

### Tab: Floor Map ⭐ (signature feature)
- **Floor picker:** horizontal scroller of floor numbers (with a tiny colored dot = that floor's average).
- **Lens selector:** Overall · Noise · View · Cleanliness · Climate · Bed.
- **Floor plan grid:** a stylized floor — rooms arranged around a central corridor (two rows), with icons for **Elevators**, **Ice machine**, **Stairs**, **Housekeeping**. Each room tile = room number + color by score for the active lens; unreported rooms are neutral grey with dashed border.
- Tap a room → `RoomPreviewSheet` (bottom sheet): number, score, verdict, top 3 tags, "Open room".
- Legend: Good / Bad / Ugly / No data, each with icon + color + label.
- Compass label "Strip side ↔ Back side" (per hotel `sides` config) so views make sense.

### Tab: Tips
- Crowd tips ranked by upvotes: "Ask for an odd-numbered room above floor 20 — Strip view." Each tip: text, author handle/level, 👍 count, "Helpful" button.
- "Add a tip" button (simple textarea sheet).

### Tab: Activity
- Chronological feed of reports + confirmations for this hotel.

---

## S5. Room (`/room/:roomId`)
**Purpose:** Answer "Should I ask for this room?" in 3 seconds.
**Header:** back, "Room 2214", actions (♥ save, ⇄ compare, share).
**Layout:**
1. **Verdict hero:** big Stayzz Score (0–100), dominant verdict badge (e.g. 🤢 UGLY), one-line summary auto-generated from the top tags: "Loud ice machine outside, otherwise clean." + freshness: "Last reported 3 weeks ago · 23 reports". Rooms with < 3 reports show a "Low confidence" caption under the score (D15).
2. **Room facts row:** Floor 22 · King · Mountain view · 420 sq ft · Near: Elevator (3 doors), Ice machine (adjacent). Icons per fact.
3. **The Good / The Bad / The Ugly** — three columns (stack on narrow screens). Each lists its top tags as `TagChip`s with counts, e.g. "Comfy bed ×12". Every chip opens `ConfirmSheet`: "Still true?" [Still true] [Fixed now] [Not sure].
4. **Category bars:** Noise, Cleanliness, View, Bed, Bathroom, Climate, Wi‑Fi, Space — horizontal bars 1–5, ordered by the user's priorities (priority categories get a ★).
5. **Trend sparkline:** score over the last 12 months; annotations like "AC replaced? Score +18 since Aug".
6. **Photos** — grid (placeholder generated images: gradient + icon + caption "Bathroom", "View"). Tap → lightbox.
7. **"Ask the front desk" card** (`RequestScriptCard`):
   - If Good: "Hi! I'm checking in on {date}. If it's available, could I be placed in room 2231 or a similar corner room on a high floor? Thank you!"
   - If Bad/Ugly: "Hi! Could you please avoid placing me in rooms near the ice machine on floor 22 (e.g. 2214)? A quiet room would be great."
   - Buttons: **Copy**, **Email it** (mailto: with subject), toggle tone (Polite / Direct).
8. **Similar rooms** — "Better options nearby": same floor/type with higher scores.
9. **Reports list** (latest 3 `ReportCard`s) + "See all {n} reports".
10. **Sticky bottom bar:** "Stayed here?" **[Report this room]** button.

**Empty state (room with no reports):** neutral grey score "—", copy: "No one has reported Room 1626 yet. You could be the first (+50 pts first-report bonus)."

---

## S6. All reports for a room (`/room/:roomId/reports`)
- Filter chips: All · Good · Bad · Ugly · With photos.
- Sort: Newest · Most helpful.
- `ReportCard` (full): avatar (generated), handle, level badge, verdict badge, "Stayed Oct 2026", trip type (Business/Leisure/Family/Solo), tags, category mini-ratings, note text (truncated w/ "more"), photos, footer: 👍 Helpful (count), ⚑ Flag.

---

## S7. Compare (`/compare?rooms=…`)
- Up to 3 columns (horizontal scroll on phone). Rows: Score, Verdict, Floor, Type, View, each category score (best value in a row gets a subtle highlight), Top Good tag, Top Ugly tag, # reports, Last reported.
- "Remove" per column; "Add room" opens a room picker for the same hotel.
- Bottom CTA: "Copy request for {best room}".

---

## S8. Saved (`/saved`)
- Segmented: Rooms · Hotels.
- Rooms grouped by hotel; each `RoomCard` with "Remove".
- Empty: illustration + "Tap ♥ on a room to keep it for your next stay."

---

## S9. Activity (`/activity`)
- Segmented: **For you** · **Trending**.
- For you: notifications (mock): "3 guests confirmed your report on Room 1108 (+15 pts)", "A room you saved changed: 2231 is now 94", "New badge: Night Owl".
- Trending: biggest score movers this week, hot hotels.
- Unread dot on tab icon when unread items exist.

---

## S10. Me / Profile (`/me`)
1. **Profile header:** generated avatar, handle (editable), level name + progress bar to next level ("Room Scout · 340 / 500 pts").
2. **Stats row:** Reports · Confirmations · Helpful votes · Cities.
3. **Badges** preview (6 latest) → `/me/badges`.
4. **My reports** (with status pill: *Live*, *Scheduled after checkout*, *Draft*) → `/me/reports`.
5. **My priorities** (edit chips).
6. Links: Settings, "How Stayzz works", "Reset demo data".

### Levels
| Level | Points |
|---|---|
| Lobby Lurker | 0 |
| Room Scout | 100 |
| Floor Captain | 500 |
| Concierge | 1,500 |
| Suite Sage | 5,000 |

### Points
| Action | Points |
|---|---|
| Submit report (verdict + ≥1 tag) | 20 |
| + note ≥ 40 chars | +10 |
| + photo (each, max 3) | +5 |
| First-ever report for a room | +50 |
| Confirm / Fixed now | 5 |
| Tip posted | 10 |
| Your report marked helpful | 2 each |

### Badges (examples)
First Check-in (first report) · Night Owl (report a noise issue) · Eagle Eye (5 photos) · Myth Buster (10 "Fixed now") · Globetrotter (reports in 3 cities) · Corner Hunter (report 3 corner rooms) · Streak ×3 (3 months in a row) · Truth Teller (25 confirmations).

---

## S11. Settings (`/settings`)
Toggles: Units (sq ft / m²), Show photos, Reduce motion. Buttons: Edit priorities, Replay onboarding, **Reset demo data** (confirm dialog → clears localStorage and reseeds).

---

## S12. 404
Illustration of a closed hotel door with a "Do Not Disturb" hanger. "This room doesn't exist (yet)." → "Back to Explore".
