# 02 — Personas & Key Journeys

## Personas

### 1. Planner Priya — "I booked, now I want the best room"
- Business traveler, 25+ nights a year. Booked a hotel for next week.
- **Wants:** the 2–3 best room numbers and a polite script to request one at check-in or by email.
- **Uses:** Search → Hotel → "Best rooms" list → Room → Copy request script → Save.

### 2. Light-sleeper Leo — "Just get me away from the noise"
- Leisure traveler, sensitive to noise.
- **Wants:** to filter rooms by **Noise** and see which floors/sides to avoid.
- **Uses:** Hotel → Floor map with "Noise" lens → avoid red zone → Compare two rooms.

### 3. Contributor Carla — "I'm in the room right now and the AC is broken"
- Wants to warn the next guest quickly, and enjoys points/badges.
- **Uses:** Big **Report** button → picks hotel/room (or "I'm staying here") → Ugly → taps *AC broken*, *Musty smell* → submit → points + badge.

### 4. Verifier Vic — "Is that still true?"
- Staying in a room that has older reports.
- **Uses:** Room → sees "Elevator noise (8 guests, last confirmed 5 months ago)" → taps **Still true** or **Fixed now**. One tap = contribution.

### 5. Skeptic Sam (the friend's investor/partner)
- Has 60 seconds to "get it."
- **Uses:** Onboarding (3 cards) → Explore → a hero hotel → floor heat-map → "Oh. That's useful."

## Key journeys (the prototype must make all of these work end-to-end)

### J1 — Find the best room at my hotel
`Explore → search "Chicago" → City → Hotel → Rooms tab (sorted Best first) → Room 1731 → "Ask for this room" → Copy → Save ♥`

### J2 — Avoid the worst rooms
`Hotel → "Rooms to avoid" section → Room 0412 → read top Ugly tags → see "Ask to avoid" script`

### J3 — Scan the floor map
`Hotel → Floor Map tab → floor picker 22 → colored grid → tap a red room → bottom sheet preview → "Open room"`

### J4 — Filter by what I care about (lenses)
`Hotel → Floor Map → Lens: Noise → map recolors by Noise score only → legend updates`

### J5 — Report a room (full)
`Report FAB → Choose hotel (recent / search) → Room number (type or pick from floor) → Stay month → Verdict → Tags → (optional) Category sliders → (optional) Note + photos → Review → Submit → Success + points`

### J6 — Quick confirm (Waze "Still there?")
`Room → tag chip "Elevator noise ×8" → Still true / Fixed now → toast "+5 pts — thanks!" → counts update immediately`

### J7 — Compare rooms
`Room A → "Compare" → Room B → "Compare" → Compare tray → side-by-side screen`

### J8 — My stuff
`Me tab → level, points, badges, my reports (edit/delete draft), saved rooms`

### J9 — Room not listed
`Hotel → Rooms → search "1626" → no match → "Be the first to report Room 1626" → Report flow prefilled`
