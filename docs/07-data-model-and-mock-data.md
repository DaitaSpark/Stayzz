# 07 — Data Model, Scoring & Mock Data

All types live in `src/data/types.ts`. All access goes through `src/data/repo.ts` (async functions with fake latency). Components never import seed files directly.

## TypeScript types

```ts
export type Verdict = 'good' | 'bad' | 'ugly';
export type Sentiment = 'positive' | 'negative';
export type Category =
  | 'noise' | 'cleanliness' | 'view' | 'bed'
  | 'bathroom' | 'climate' | 'wifi' | 'space';
export type RoomType = 'king' | 'double_queen' | 'suite' | 'accessible_king' | 'studio';
export type ViewType = 'city' | 'water' | 'strip' | 'mountain' | 'pool' | 'courtyard' | 'wall' | 'parking';
export type TripType = 'business' | 'leisure' | 'family' | 'couple' | 'solo';
export type PriceTier = 1 | 2 | 3 | 4;

export interface City {
  id: string;            // 'las-vegas'
  name: string;          // 'Las Vegas'
  state: string;         // 'NV'
  gradient: [string, string]; // art colors for the card
  lat: number; lng: number;
}

export interface HotelLayout {
  floors: { min: number; max: number };   // e.g. 3..30
  roomsPerFloor: number;                   // e.g. 36 → room numbers 01..36
  sides: {                                 // see DECISIONS D3
    even: { label: string; view: ViewType }; // e.g. { label: 'Mountain side', view: 'mountain' }
    odd:  { label: string; view: ViewType }; // e.g. { label: 'Strip side', view: 'strip' }
    street: 'even' | 'odd';                  // side facing street/parking
  };
  elevatorNear: number[];                  // room indexes near elevators, e.g. [17,18,19,20]
  iceMachineNear: number[];                // e.g. [14,15]
  stairsNear: number[];                    // e.g. [1,36]
  cornerRooms: number[];                   // config flag, not geometry (D5), e.g. [1,2,31,32,33,34]
  numberFormat: 'floor+2';                 // floor 22, index 14 → '2214'
}

export interface Hotel {
  id: string;            // 'las-vegas-the-meridian-tower'
  cityId: string;
  name: string;          // fictional
  neighborhood: string;
  priceTier: PriceTier;
  gradient: [string, string];
  lat: number; lng: number;
  layout: HotelLayout;
  amenities: string[];
}

export interface Room {
  id: string;            // `${hotelId}-${number}`
  hotelId: string;
  number: string;        // '2214'
  floor: number;
  index: number;         // position on floor
  type: RoomType;
  view: ViewType;
  sizeSqFt: number;
  near: Array<'elevator' | 'ice' | 'stairs' | 'housekeeping'>;
  isCorner: boolean;
}

export interface Report {
  id: string;
  roomId: string;
  authorId: string;
  verdict: Verdict;
  tags: string[];                         // tag ids
  ratings: Partial<Record<Category, 1|2|3|4|5>>;
  note?: string;
  photos: string[];                       // data URLs or placeholder ids
  stayMonth: string;                      // 'YYYY-MM' (never exact day)
  tripType?: TripType;
  createdAt: string;                      // ISO
  status: 'live' | 'scheduled' | 'draft';
  helpfulCount: number;
}

export interface Confirmation {
  id: string;
  roomId: string;
  tagId: string;
  userId: string;
  kind: 'still_true' | 'fixed';
  createdAt: string;
}

export interface Tag {
  id: string;             // 'ice-machine'
  label: string;          // 'Ice machine'
  category: Category | 'location' | 'accessibility';
  sentiment: Sentiment;
  icon: string;           // lucide icon name
}

export interface Tip {
  id: string; hotelId: string; authorId: string;
  text: string; upvotes: number; createdAt: string;
}

export interface User {
  id: string;
  handle: string;         // 'NightOwl_42'
  points: number;
  badges: string[];
  priorities: Category[]; // max 3
  savedRoomIds: string[];
  savedHotelIds: string[];
  compareRoomIds: string[]; // max 3
  recentHotelIds: string[];
  upcomingStay?: { hotelId: string; checkIn: string; checkOut: string };
}

/** Derived (computed, never stored) */
export interface RoomSummary {
  room: Room;
  score: number | null;             // 0..100, null when no reports
  verdict: Verdict | null;          // dominant (weighted)
  counts: { good: number; bad: number; ugly: number };
  categoryScores: Partial<Record<Category, number>>; // 1..5 weighted avg
  topTags: Array<{ tagId: string; count: number; lastConfirmedAt: string; fixedCount: number }>;
  reportCount: number;
  lastReportedAt: string | null;
  trend: Array<{ month: string; score: number }>;
  summaryLine: string;              // "Loud ice machine outside, otherwise clean."
}
```

## Scoring (`src/data/scoring.ts`, pure functions)

### Recency weight
Each report has weight `w = 0.5 ^ (ageInDays / 180)` → a 6-month-old report counts half; 1 year old counts a quarter.

### Room score (0–100)
```
verdictValue: good = 100, bad = 45, ugly = 5
baseScore = Σ(w_i × verdictValue_i) / Σ(w_i)

ratingAdj: if category ratings exist, ratingAvg (1..5) → (ratingAvg - 3) × 5   // ±10 max
confirmAdj: for each negative tag, fixedRatio = fixed / (stillTrue + fixed + reportsWithTag)
            add +4 × fixedRatio (cap +12 total)

score = clamp(round(baseScore + ratingAdj + confirmAdj), 0, 100)
confidence: low (<3 reports), medium (3–9), high (10+) → shown as "Low confidence" label
```

### Dominant verdict
Weighted counts by `w`; highest wins. Tie → the worse verdict (safer for guests).

### Score bands (UI colors)
| Score | Band | Color token |
|---|---|---|
| 75–100 | Good | `good` |
| 45–74 | Bad | `bad` |
| 0–44 | Ugly | `ugly` |
| null | No data | `neutral` |

### Lens scores (floor map)
For lens = category, use that category's weighted rating (1..5) mapped to 0..100; if no ratings, infer from tags in that category (positive tag → 80, negative → 25, weighted by count). Fallback null.

### Tag status
A tag is **"Likely fixed"** when `fixed ≥ 2` and `fixed > stillTrue` in the last 120 days → chip shows strikethrough + "Fixed?" label.

### Summary line generator
Take top negative tag (if any) + top positive tag → template:
- Ugly/Bad: "{Neg} is the catch{, but {pos}}." → "Ice machine is the catch, but the bed is comfy."
- Good: "{Pos}{ and {pos2}}." → "Corner room with a great view and dead quiet."

### Hotel score
Average of room scores weighted by each room's `reportCount` (rooms with no reports excluded).

## Mock data

### Cities (real cities, 6)
Las Vegas NV · New York NY · Chicago IL · Miami FL · Orlando FL · Nashville TN

### Hotels (fictional — 3 per city = 18)
| City | Hotels |
|---|---|
| Las Vegas | The Meridian Tower ⭐hero · Desert Bloom Resort · Neon Palms Hotel |
| New York | The Halston Grand · Hudson Loft Hotel · Midtown Lantern |
| Chicago | The Lakeview Ashby ⭐hero · Riverwalk Commons · The Loop Ironworks |
| Miami | Coral Tide Beach Hotel · The Biscayne Glass · Palmetto House |
| Orlando | Parkside Family Suites · Lake Eola Inn · The Citrus Crown |
| Nashville | The Broadway Ballad · Gulch Hotel & Hall · Music Row House |

Give each a plausible neighborhood, price tier, layout (floors 3–30, 20–40 rooms/floor), sides ("Strip side / Mountain side", "Lake side / City side", "Ocean side / Bay side", etc.), and amenity indexes.

### Generator (`src/data/generator.ts`)
Deterministic with a seeded RNG (e.g. mulberry32, seed `20261210`).
1. Create **all rooms** for every hotel from its layout (a 30-floor × 36-room tower = 1,000+ rooms — fine).
2. Assign room type/view by rules: corners → suite or king, even index → `sides.even.view`, odd → `sides.odd.view`; lowest 3 floors on the `sides.street` side → `parking`/`wall` view.
3. Create **reports for ~35% of rooms**, 1–25 reports each (skewed: most 1–4, a few 15+), stay months spread over the last 30 months.
4. **Make patterns real**, so the floor map tells a story:
   - Rooms in `iceMachineNear` → 70% chance Ugly/Bad with tag *Ice machine*.
   - Rooms in `elevatorNear` → *Elevator noise* frequent.
   - `cornerRooms` above mid-height → mostly Good with *Corner room*, *Great view*.
   - Floors ≤ 5 on the `sides.street` side → *Street noise*.
   - Rooms in `reservedEmptyRoomIds` (e.g. Meridian **1626**) never get reports, so the "Be the first" demo always works (D2).
   - Pick 2–3 rooms per hotel with a **recovery arc**: Ugly reports for *AC broken* 12+ months ago, then "Fixed now" confirmations and Good reports recently (shows up in "Recently changed").
5. Create ~120 fictional users (handles like `CornerHunter`, `QuietPlz`, `RoadWarrior88`), points distributed.
6. Create 4–8 tips per hotel derived from the patterns ("Avoid rooms ending in 14 and 15 — ice machine.").

### Hero rooms (handcrafted; must exist exactly as written for the demo)
**The Meridian Tower, Las Vegas** (floors 3–30, 36 rooms/floor; odd = Strip side `strip`, even = Mountain side `mountain`, street = even; cornerRooms [1,2,31,32,33,34]; iceMachineNear [14,15]; elevatorNear [17,18,19,20]; stairsNear [1,36] — see D4/D5)
- **2214** — Ugly, score ~18, 23 reports. Top tags: *Ice machine* ×14, *Thin walls* ×6, *Comfy bed* ×5. Note: "The ice machine is literally outside the door. It clunks every 20 minutes all night."
- **2231** — Good, score ~94, 17 reports. *Corner room* ×12, *Great view* ×15, *Dead quiet* ×9. Note: "Floor-to-ceiling Strip view. Ask for this one."
- **1108** — Recovery arc: AC broken (2025) → Fixed now ×3 → Good recently. Trend sparkline climbs from 30 to 82.
- **0412** — Ugly: *Street noise*, *Parking lot view*, *Musty smell*.

**The Lakeview Ashby, Chicago** (floors 2–24, 32 rooms/floor; odd = Lake side `water`, even = City side `city`, street = even — see D1/D4)
- **1731** — Good 91: *Water view*, *Spacious*, *Great shower*.
- **0907** — Bad 58: great room, *Weak water pressure*.
- **1219** — Ugly 22: *Connecting door noise*, *Smoke smell*.

### Seed current user
```ts
{ id: 'me', handle: 'You', points: 340, badges: ['first-checkin','night-owl'],
  priorities: ['noise','view','bed'], savedRoomIds: [], savedHotelIds: [],
  compareRoomIds: [], recentHotelIds: ['las-vegas-the-meridian-tower'],
  upcomingStay: { hotelId: 'las-vegas-the-meridian-tower', checkIn: <today+9d>, checkOut: <today+12d> } }
```
Plus 2 existing reports by "me" (one live, one scheduled) and 4 activity notifications.

## Repository API (`src/data/repo.ts`)
```ts
listCities(): Promise<CityWithStats[]>
getCity(id): Promise<City>
listHotels(cityId, opts?: {sort, filters}): Promise<HotelWithStats[]>
getHotel(id): Promise<HotelWithStats>
listRooms(hotelId, opts?: {sort, filters, query}): Promise<RoomSummary[]>
getFloor(hotelId, floor): Promise<RoomSummary[]>     // includes unreported rooms (score null)
getRoom(roomId): Promise<RoomSummary>
listReports(roomId, opts?): Promise<ReportWithAuthor[]>
listTips(hotelId): Promise<TipWithAuthor[]>
search(q): Promise<{cities, hotels, rooms}>
trending(): Promise<{rooms, hotels, freshReports, avoid}>
submitReport(draft): Promise<{report, pointsEarned, newBadges, levelUp?}>
confirmTag(roomId, tagId, kind): Promise<{pointsEarned}>
markHelpful(reportId): Promise<void>
addTip(hotelId, text): Promise<Tip>
resetDemo(): Promise<void>
```
User-created world data (reports, confirmations, tips, helpful votes) is stored in localStorage under `stayzz:v1:world:*` and **merged over** the generated seed on load. The user profile (points, badges, priorities, saved/compare/recent, drafts, settings) lives in the Zustand `userStore` under `stayzz:v1:user`. `submitReport`/`confirmTag` take the user snapshot and *return* points/badges/level-up for the store to apply (single source of truth — D10). `resetDemo()` clears both namespaces. Room summaries are computed per hotel on first access and cached (D12).
