# 06 — Component Inventory

Build these in `src/components/`. Every component: typed props, keyboard accessible, dark-mode-agnostic (light theme only for now), and documented with a short JSDoc comment.

## Layout & navigation
| Component | Purpose | Key props |
|---|---|---|
| `AppShell` | Phone-width column, safe-area padding, renders `TopBar` + outlet + `TabBar` | `hideTabBar?` |
| `TopBar` | Back button, title, right actions; turns solid on scroll | `title`, `onBack?`, `actions?: ReactNode`, `transparent?` |
| `TabBar` | 5 tabs, center raised **Report** FAB, unread dot support | — (reads route + store) |
| `Tabs` | Sticky in-page tabs (Hotel page) synced to `?tab=` | `tabs: {id,label}[]`, `value`, `onChange` |
| `BottomSheet` | Draggable sheet with backdrop, focus trap, Esc to close | `open`, `onClose`, `title?`, `children` |
| `Toast` / `useToast()` | Transient messages above tab bar | `show(message, {tone, icon})` |
| `CompareTray` | Sticky pill when compare queue has rooms | — |

## Data display
| Component | Purpose | Key props |
|---|---|---|
| `ScoreRing` | 0–100 circular score, color by band, "—" when null | `score: number\|null`, `size: 'sm'\|'md'\|'lg'` |
| `VerdictBadge` | Emoji + label + color pill: GOOD / BAD / UGLY | `verdict`, `size?` |
| `VerdictBar` | Stacked horizontal bar of G/B/U % with labels | `counts: {good,bad,ugly}` |
| `TagChip` | Tag text + count, sentiment color + icon; clickable → confirm | `tag`, `count?`, `sentiment`, `onClick?`, `selected?` |
| `CategoryBar` | Label + 1–5 bar + numeric, ★ if priority | `category`, `value: number\|null`, `priority?` |
| `Sparkline` | Small SVG line of monthly scores with optional annotation dot | `points: {month, score}[]` |
| `FreshnessLabel` | "Last reported 3 weeks ago" with color fade as it ages | `date` |
| `Avatar` | Generated avatar from handle (initials + deterministic color/shape) | `handle`, `size` |
| `LevelPill` | Level name + points | `points` |
| `StatTile` | Number + label | `value`, `label` |

## Cards
| Component | Purpose | Key props |
|---|---|---|
| `CityCard` | Gradient art + name + counts | `city` |
| `HotelCard` | Name, neighborhood, price tier, ScoreRing, VerdictBar mini, best room | `hotel`, `variant: 'list'\|'compact'` |
| `RoomCard` | Room #, floor, type, view, ScoreRing, verdict, top 2 tags, report count, ♥ | `room`, `variant: 'full'\|'compact'` |
| `ReportCard` | Report with author, verdict, stay month, tags, note, photos, helpful/flag | `report`, `variant: 'full'\|'compact'` |
| `TipCard` | Tip text, author, upvotes | `tip` |
| `RequestScriptCard` | Generated front-desk script with Copy / Email / tone toggle | `room`, `hotel`, `mode: 'request'\|'avoid'` |
| `BadgeCard` | Badge icon, name, description, locked/unlocked | `badge`, `unlocked` |
| `EmptyState` | Illustration (lucide icon in a soft circle) + title + body + CTA | `icon`, `title`, `body`, `action?` |
| `Skeleton` | Shimmer blocks for loading | `className` |

## Floor map
| Component | Purpose | Key props |
|---|---|---|
| `FloorPicker` | Horizontal floor numbers with avg-score dots | `floors`, `value`, `onChange` |
| `LensSelector` | Segmented: Overall/Noise/View/Cleanliness/Climate/Bed | `value`, `onChange` |
| `FloorPlan` | SVG/CSS grid of a floor: two rows of rooms around a corridor, amenity icons (elevator, ice, stairs, housekeeping), side labels | `hotel`, `floor`, `rooms`, `lens`, `onRoomClick` |
| `RoomTile` | Single room on the plan: number + color + verdict icon; dashed when no data | `room`, `lensScore`, `selected` |
| `MapLegend` | Good/Bad/Ugly/No data with icon+color+label | — |
| `RoomPreviewSheet` | Bottom-sheet preview from the plan | `roomId`, `onOpen` |

## Forms & inputs
| Component | Purpose | Key props |
|---|---|---|
| `SearchInput` | Input with icon, clear, debounced onChange | `value`, `onChange`, `placeholder`, `autoFocus?` |
| `SegmentedControl` | 2–4 options | `options`, `value`, `onChange` |
| `ChipGroup` | Multi/single select chips with max | `options`, `value`, `onChange`, `max?` |
| `VerdictPicker` | Three big verdict cards (Report step 3) | `value`, `onChange` |
| `TagPicker` | Grouped sentiment tags w/ "Others said…" | `verdict`, `existingTags`, `value`, `onChange` |
| `RatingPips` | 1–5 control with emoji/labels; arrow keys work | `value`, `onChange`, `label` |
| `MonthPicker` | Month + year selects | `value`, `onChange`, `min`, `max` |
| `PhotoPicker` | Up to 3 images, thumbnails, remove | `value`, `onChange` |
| `StepProgress` | Segmented progress bar | `step`, `total` |
| `ConfirmSheet` | "Still true?" micro-flow | `roomId`, `tag` |
| `Button` | Variants: primary, secondary, ghost, danger, verdict(good/bad/ugly); sizes sm/md/lg; loading state | standard |
| `IconButton` | Icon-only with required `aria-label` | `icon`, `label` |

## Utilities / hooks
- `useRepo()` — typed access to `repo.ts` with loading/error state (`useAsync` pattern).
- `useTimeAgo(date)`, `formatStayMonth(date)` → "Oct 2026".
- `useCopy()` — clipboard with toast.
- `usePrefersReducedMotion()`.
