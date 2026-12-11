# 01 — Product Vision

## One-liner
**Stayzz tells you which hotel room to ask for — and which to avoid — using reports from people who actually slept there.**

## The problem
Hotel reviews rate the *hotel*. But the experience lives in the *room*. Two guests at the same hotel, same price, can have opposite stays:
- Room 1408 sits next to the elevator and the ice machine. Room 1431 is a quiet corner with a skyline view.
- Some rooms have a connecting door with paper-thin sound, a broken AC, a view of a brick wall, or a musty smell that never goes away.

Today that knowledge is buried in long reviews ("we were in room 14-something…") or lost entirely.

## The concept — why "Waze for rooms"
Waze works because of four things. Stayzz copies each one:

| Waze | Stayzz |
|---|---|
| Drivers report hazards in **one or two taps** | Guests report a room in **under 30 seconds**: verdict + tags |
| Reports are **confirmed or cleared** by the next drivers ("Still there?") | Each room issue can be **confirmed ("Still true")** or **cleared ("Fixed now")** by later guests |
| Info is **fresh**; old reports fade | Reports **decay over time**; renovated rooms aren't punished forever |
| **Gamified** contributors (points, levels, badges) | Points, levels ("Room Scout" → "Suite Sage"), badges, streaks |
| A **map** you glance at | A **floor heat-map**: every room colored Good / Bad / Ugly at a glance |

## Core vocabulary — "The Good, the Bad & the Ugly"
Every report has one overall **verdict**:

| Verdict | Meaning | Example |
|---|---|---|
| **Good** 😎 | Ask for this room. | "Corner room, huge windows, dead quiet." |
| **Bad** 😕 | Livable, but there's a catch. | "Nice room but the shower pressure is weak." |
| **Ugly** 🤢 | Avoid. Ask to switch. | "Ice machine outside the door rattles all night." |

Reports also carry quick **tags** (e.g. *Great view*, *Elevator noise*, *Musty smell*) and optional **category ratings** (Noise, Cleanliness, View, Bed, Bathroom, Climate, Wi‑Fi, Space).

## Product principles
1. **Room-level or it doesn't count.** Every screen leads toward a specific room number.
2. **Glanceable first, detail second.** Colors, scores and tags first; written notes are a tap away.
3. **Fast to give back.** Reporting must be faster than writing a review. Tags over typing.
4. **Fresh beats many.** One report from last month outweighs five from 2022.
5. **Actionable.** Every room page ends with what to *do*: "Ask for this room" script, or "Ask to avoid floors 3–5, west side."
6. **Fair to hotels.** Show "Fixed now" confirmations prominently. Rooms can recover their score.

## Safety & privacy (non-negotiable product rules)
- **Never show live occupancy.** No "someone is in 1412 right now." Reports display **stay month + year only** (e.g. "Stayed Oct 2026").
- **Report publishing delay** (UI copy only for now): "Your report goes live after your checkout date." The "I'm staying here now" mode saves a draft, not a live post.
- Reporters show a **handle + level**, never a real name or photo of their face. Avatars are generated (initials/shapes).
- Photo upload copy reminds users: "No people, no documents, no room-key cards in photos."
- Every report has **"Flag"** (wrong room, offensive, fake) — UI only in this phase.

## Success for this prototype
Your friend can hand his phone to a stranger, and within 60 seconds they:
1. Find a hotel in a city,
2. Understand which rooms are good/bad from the floor map,
3. Open a room and know exactly what to ask the front desk,
4. Submit their own report and feel rewarded.

## Brand voice
Friendly, a little cheeky, traveler-to-traveler. Short sentences. Never snarky about hotel staff.
- ✅ "Room 2214's ice machine has fans. You won't be one of them."
- ✅ "Score bumped! 3 guests say the AC is fixed."
- ❌ "This hotel is garbage."
