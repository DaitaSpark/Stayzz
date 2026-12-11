# 03 — Information Architecture

## Navigation model
A phone-style app shell:
- **Top bar** per screen (back button, title, contextual actions).
- **Bottom tab bar** (persistent on top-level screens, hidden inside the Report flow):

| Tab | Icon (lucide) | Route |
|---|---|---|
| Explore | `Compass` | `/` |
| Saved | `Heart` | `/saved` |
| **Report** (center, raised FAB) | `Plus` inside a circle, labelled "Report" | opens `/report` |
| Activity | `Bell` | `/activity` |
| Me | `User` | `/me` |

## Sitemap

```
/onboarding                      3-card intro (first launch only)
/                                Explore (home)
/search?q=                       Search results (cities, hotels, rooms)
/city/:cityId                    City → hotel list (list/map toggle)
/hotel/:hotelId                  Hotel overview (tabs below)
   ?tab=overview|rooms|floors|tips|activity
/hotel/:hotelId/floor/:floor     Deep link to a floor on the floor map
/room/:roomId                    Room detail
/room/:roomId/reports            All reports for a room (filter/sort)
/compare?rooms=a,b,c             Compare up to 3 rooms
/report                          Report flow (full-screen, step-based)
/report?roomId=…                 Report flow prefilled
/report/success                  Post-submit celebration
/saved                           Saved rooms + saved hotels
/activity                        Activity feed (my notifications + nearby/trending)
/me                              Profile: level, points, badges, my reports
/me/reports                      My reports list
/me/badges                       Badge cabinet
/settings                        Preferences (units, what I care about, reset demo data)
*                                404 → friendly "Room not found" page
```

## IDs (human-readable, used in URLs)
- City: `las-vegas`, `new-york`, `chicago`, `miami`, `orlando`, `nashville`
- Hotel: `{city}-{slug}` e.g. `las-vegas-the-meridian-tower`
- Room: `{hotelId}-{roomNumber}` e.g. `las-vegas-the-meridian-tower-2214`

## Global elements
- **Toast** system (bottom, above tab bar).
- **Bottom sheet** for previews (room preview from floor map, filter panels, share).
- **Compare tray**: sticky pill above the tab bar when 1–3 rooms are queued ("Compare 2 rooms →").
- **Offline/demo banner** (dismissible): "Demo mode — data is simulated."

## Settings: "What I care about"
User picks up to 3 priorities (Noise, View, Cleanliness, Bed, Bathroom, Climate, Wi‑Fi, Space). These:
- Re-order category bars on Room pages,
- Pre-select the floor-map lens (first priority that has a lens, else Overall — D7),
- Adjust the "Best for you" sort on hotel Rooms tab.
