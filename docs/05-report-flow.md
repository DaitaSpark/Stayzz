# 05 — The Report Flow ("Good / Bad / Ugly")

This is the Waze moment. It must be **fast, fun, and finishable in under 30 seconds** with just taps.

## Entry points
| From | Prefill |
|---|---|
| Center **Report** tab (FAB) | nothing → starts at Step 1 |
| Room page "Report this room" | hotel + room → starts at Step 3 |
| Hotel page → Rooms search "no match" | hotel + room number → Step 3 |
| Upcoming stay card | hotel + stay dates → Step 2 |

## Layout
Full-screen modal route. Top: ✕ close (confirms "Discard report?" if anything entered; offers **Save draft**), step title, **progress bar** (segments). Bottom: sticky **Back** / **Next** buttons. Next is disabled until the step is valid. Steps marked *optional* show a "Skip" link.

Drafts autosave to the store on every change.

## Steps

### Step 1 — Which hotel?
- Search input + **Recent hotels** (from history) + **"I'm staying here now"** suggestion (mock: the upcoming stay hotel).
- Selecting a hotel → Step 2.

### Step 2 — Which room?
- Large numeric input "Room number" (numeric keypad on mobile, `inputMode="numeric"`).
- Live validation against the hotel's config: floor exists, room index plausible. If the room exists in data → show mini preview ("Room 2214 · 23 reports · Ugly"). If not → "New room! You'll be the first (+50 pts)."
- Alternative: "Pick from floor map" link → compact floor map picker.
- **Stay month** picker (Month + Year, default current month; cannot be in the future).
- Trip type chips (optional): Business · Leisure · Family · Couple · Solo.

### Step 3 — The verdict ⭐
Three huge tappable cards, stacked vertically, each with emoji, label, and one-line meaning:
- 😎 **GOOD** — "I'd ask for this room again."
- 😕 **BAD** — "It was okay, but there's a catch."
- 🤢 **UGLY** — "Avoid. I'd ask to switch."
Selecting one animates (scale + color fill) and auto-advances after 300ms.

### Step 4 — What stood out? (tags)
- Tag grid grouped by category with icons. Tags are **sentiment-coded** (positive / negative). The grid surfaces the most relevant first: after **Good**, positive tags first; after **Bad/Ugly**, negative tags first. All are still available.
- Must select **at least 1** tag; soft max of 8.
- If this room already has tags from others, show them on top as "**Others said…**" with a quick ✓ to agree (counts as confirmations, too).
- "+ Something else" → short free-text tag (max 24 chars).

**Tag library (seed, extend as needed):**

| Category | Positive | Negative |
|---|---|---|
| Noise | Dead quiet · Good soundproofing | Elevator noise · Ice machine · Street noise · Thin walls · Connecting door noise · HVAC rattle · Construction |
| View | Great view · Corner room · Water view · City view · Sunrise/sunset | Wall view · Parking lot view · Blocked view |
| Cleanliness | Spotless · Fresh linens | Musty smell · Stains · Dusty · Smoke smell · Pests |
| Bed | Comfy bed · Great pillows | Saggy mattress · Squeaky bed · Small bed |
| Bathroom | Great shower · Strong water pressure · Bathtub | Weak water pressure · Hot water issues · Mold · Slow drain |
| Climate | AC works great · Windows open | AC broken · Too hot · Too cold · Loud AC |
| Wi‑Fi & Tech | Fast Wi‑Fi · Plenty of outlets | Weak Wi‑Fi · Dead outlets · TV broken |
| Space & Light | Spacious · Lots of light · Blackout curtains | Cramped · Dark · Curtains leak light |
| Location in hotel | Close to elevator · Away from elevator | Long walk · Near housekeeping |
| Accessibility | Roll-in shower · Grab bars | Step into tub · Narrow doorway |

### Step 5 — Rate the details (*optional*)
- Category list with 5-step rating control (emoji faces or 1–5 pips): Noise, Cleanliness, View, Bed, Bathroom, Climate, Wi‑Fi, Space.
- User's priority categories shown first with ★.
- Unrated = omitted (not 0).

### Step 6 — Add a note & photos (*optional*)
- Textarea, 500 char max, live counter; placeholder rotates: "What should the next guest know?", "Any tip for requesting this room?".
- Bonus nudge: "Add 40+ characters for +10 pts".
- Photo picker: up to 3 (`<input type="file" accept="image/*">`). Store as object URLs/data URLs in memory + localStorage (resize to ≤ 800px). Reminder line: "No people, documents, or key cards please."

### Step 7 — Review & submit
- Summary card: hotel, room, stay month, verdict badge, tags, ratings, note excerpt, photo thumbs.
- Points preview: "You'll earn **85 pts**" with breakdown (the number is illustrative; always show the computed total. "Others said" agrees are +5 each, max 5 per report — D13).
- Publishing note: "Goes live after your checkout. We never show who's in a room right now."
  - Past stay → published as `live` immediately. "I'm staying here now" / active upcoming stay → `scheduled`, hidden from public and scores until `checkOut` passes (D6).
- **Submit** button (full-width, verdict color).

### Success (`/report/success`)
- Confetti burst (Framer Motion, respects Reduce Motion), big "+85 pts".
- Level progress bar animates; if level-up → "You're now a **Floor Captain**!" card.
- New badge unlock card (if any).
- "See how your report changed Room 2214" → room page shows the new report at top + updated score.
- Secondary: "Report another room", "Done".

## Quick confirm (micro-flow, outside the full flow)
On any tag chip in a Room page → `ConfirmSheet`:
- Title: "Elevator noise — still true?" Sub: "8 guests said so · last confirmed 5 months ago".
- Buttons: **Still true** (negative tag → red outline; positive → green) · **Fixed now / Not anymore** · **Didn't notice**.
- One confirmation per user per tag per room (store remembers). Toast "+5 pts". Counts and room score update immediately.

## Validation summary
| Step | Rule |
|---|---|
| 1 | hotel selected |
| 2 | room number is digits, 3–5 chars, floor within hotel range; stay month ≤ now and ≥ 3 years ago |
| 3 | verdict selected |
| 4 | ≥ 1 tag |
| 5–6 | optional |
| 7 | — |
