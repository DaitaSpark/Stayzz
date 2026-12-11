# 08 — Design System

## Personality
Night-time calm meets traveler fun. Think: a cozy hotel hallway at night, glowing room numbers, a dash of playful. Clean, rounded, high-contrast, thumb-friendly.

## Logo / wordmark
Text wordmark **Stayzz**: "Stay" in ink, "zz" in the brand violet, slightly raised and italic like a sleepy "zz". Optional mark: a rounded door shape with "zz" inside. Build as an inline SVG component `Logo`.

## Color tokens (add to `tailwind.config` → `theme.extend.colors`)

| Token | Hex | Use |
|---|---|---|
| `ink` | `#14122B` | Primary text, dark surfaces |
| `ink-2` | `#4A4766` | Secondary text |
| `ink-3` | `#6E6A8A` | Tertiary text, placeholders (was `#8A87A3`, failed AA — D9) |
| `canvas` | `#F6F5FB` | App background |
| `surface` | `#FFFFFF` | Cards, sheets |
| `line` | `#E6E4F0` | Borders, dividers |
| `brand` | `#5B4BFF` | Primary actions, links, active tab |
| `brand-ink` | `#3A2DD6` | Pressed / hover |
| `brand-soft` | `#ECEAFF` | Brand tints, selected chips |
| `night` | `#1E1A4D` | Hero headers, onboarding background |
| `good` | `#12A16B` | Good verdict, positive tags |
| `good-soft` | `#E3F6EE` | Good backgrounds |
| `bad` | `#E39B12` | Bad verdict |
| `bad-soft` | `#FDF2DC` | Bad backgrounds |
| `ugly` | `#E0435A` | Ugly verdict, negative tags |
| `ugly-soft` | `#FDE6EA` | Ugly backgrounds |
| `neutral` | `#B9B6CC` | No data (dashed borders) |
| `good-ink` | `#0A7A50` | Good text; white-text Good pills/buttons |
| `bad-ink` | `#8A5A00` | Bad text on white / `bad-soft` |
| `ugly-ink` | `#C42D45` | Ugly text; white-text Ugly pills/buttons |

**Contrast rules (all verified ≥ 4.5:1, see DECISIONS D9):**
- `good` / `bad` / `ugly` are **fills** for large surfaces, map tiles, icons, rings and bars, never behind small white text.
- Small text, and filled pills/buttons with white text, use `good-ink` / `ugly-ink`. Text on `bad` fill uses `ink`.
- Text on a `-soft` background uses the matching `-ink` shade.
- White on `brand` is fine (5.39:1).

### Verdict system (always icon + label + color)
| Verdict | Emoji | Lucide icon | Label | Fill | Soft |
|---|---|---|---|---|---|
| Good | 😎 | `ThumbsUp` | GOOD | `good` | `good-soft` |
| Bad | 😕 | `AlertTriangle` | BAD | `bad` | `bad-soft` |
| Ugly | 🤢 | `XOctagon` | UGLY | `ugly` | `ugly-soft` |
| No data | — | `CircleDashed` | NO REPORTS | `neutral` | `canvas` |

Use emoji on large playful surfaces (verdict picker, hero), lucide icons in dense UI (chips, tiles, legend).

## Typography
- **Display / headings:** "Bricolage Grotesque" (Google Fonts), weights 600/700. Friendly, a bit quirky.
- **Body / UI:** "Inter", weights 400/500/600.
- **Numbers (scores, room numbers):** Inter with `font-variant-numeric: tabular-nums`; room numbers in headings use Bricolage 700.

| Style | Size / line | Weight |
|---|---|---|
| `display` | 32 / 38 | 700 |
| `h1` | 24 / 30 | 700 |
| `h2` | 20 / 26 | 600 |
| `h3` | 17 / 22 | 600 |
| `body` | 15 / 22 | 400 |
| `body-strong` | 15 / 22 | 600 |
| `caption` | 13 / 18 | 500 |
| `micro` | 11 / 14 | 600, uppercase, tracking 0.06em |

## Spacing, radius, elevation
- 4-pt grid; screen side padding 16px; section gap 24px; card padding 16px.
- Radius: chips `full`, buttons `14px`, cards `20px`, sheets `28px` (top corners), room tiles `10px`.
- Shadows: `card` = `0 1px 2px rgba(20,18,43,.06), 0 4px 16px rgba(20,18,43,.06)`; `float` (FAB, sheets) = `0 8px 30px rgba(20,18,43,.18)`.
- Touch targets ≥ 44×44px.

## Signature surfaces
- **Hero headers** (City/Hotel): `night` → `brand` gradient with a subtle grid of tiny "windows" (CSS radial-gradient dots), a few lit in warm yellow `#FFD66B`. This motif = Stayzz.
- **Floor plan:** corridor is a light `line` strip; room tiles sit above/below; amenity icons in small `ink` circles in the corridor. Selected tile gets a 2px `brand` ring + lift.
- **Report FAB:** 60px circle, `brand` fill, white `Plus`, `float` shadow, sits 16px above the tab bar's top edge; label "Report" under it.

## Motion (Framer Motion; all disabled under Reduce Motion)
| Moment | Motion |
|---|---|
| Verdict select | scale 1 → 1.04 → 1, background fills from center, 250ms |
| Step change | slide x 24px + fade, 200ms |
| Bottom sheet | spring from bottom (stiffness 380, damping 34) |
| Score ring | stroke animates from 0 to value on mount, 600ms ease-out |
| Success | confetti burst (40 particles in verdict + brand colors), points count-up |
| Confirm toast | slide up + fade, auto-hide 2.2s |

## Iconography
lucide-react, 20px default, 1.75 stroke. Category icons:
Noise `Volume2` · Cleanliness `Sparkles` · View `Mountain` · Bed `BedDouble` · Bathroom `ShowerHead` · Climate `Thermometer` · Wi‑Fi `Wifi` · Space `Maximize2` · Elevator `ArrowUpDown` · Ice `Snowflake` · Stairs `Footprints` · Housekeeping `SprayCan`.

## Imagery
No stock photos needed. Use gradient "art" blocks (city/hotel `gradient` pairs) with the window-grid motif. Room photos in mock data are placeholder tiles: soft gradient + category icon + caption.

## Copy style
- Buttons: verbs. "Report this room", "Copy request", "Still true".
- Numbers first: "23 reports", "Score 94".
- Empty states are encouraging and offer points.
