# 11 — Future Roadmap (parked — do NOT build now)

Captured so the UI decisions today don't block them tomorrow.

## Next: structure & admin
- **Real backend** (e.g. Supabase/Postgres) — `repo.ts` is the swap point.
- **Auth** (email magic link, Apple/Google sign-in); anonymous browsing stays allowed.
- **Admin / moderation console:** flagged reports queue, user trust scores, merge duplicate rooms, edit hotel layouts, ban/shadow-ban.
- **Hotel data onboarding:** import hotel lists, floor layouts, room numbering schemes (some hotels use letters, towers, wings).
- **Anti-fraud:** rate limits, trust-weighted scoring, optional stay verification (photo of folio with personal info redacted, or email receipt parsing).

## Product ideas
- **Hotel partner portal:** hotels respond ("Ice machine relocated in Nov") → room badge "Hotel responded".
- **Booking integration:** "Request room 2231" passed with the booking, or affiliate links.
- **Pre-arrival assistant:** 48h before check-in, push "Your best rooms at Meridian: 2231, 2233. Copy request?"
- **Check-in mode:** geofenced "Welcome to Meridian — how's your room?" (still delayed publishing for safety).
- **Wings/towers support** in the floor map; real floor plans uploaded by hotels.
- **Accessibility-first filters** with verified accessible-room details.
- **Shareable room cards** (image) for social.
- **Multi-language**, metric units, international cities.
- **Dark mode.**

## Open questions for the founder
1. Monetization: hotels (insights/SaaS), travelers (premium), affiliates — or all three?
2. How do we handle rooms renumbered after renovation?
3. Minimum trust before a new user's report affects a score?
4. Do hotels get a right of reply in v1?
5. Brand tone: playful (current) or more premium?
