import type { Hotel, HotelLayout, PriceTier, SideInfo } from '../types';

/** Compact layout builder. Indexes are 1-based positions on a floor. */
function layout(
  floors: [number, number],
  roomsPerFloor: number,
  even: SideInfo,
  odd: SideInfo,
  street: 'even' | 'odd',
  extra: Partial<Pick<HotelLayout, 'elevatorNear' | 'iceMachineNear' | 'stairsNear' | 'housekeepingNear' | 'cornerRooms'>> = {},
): HotelLayout {
  const n = roomsPerFloor;
  const mid = Math.round(n / 2);
  return {
    floors: { min: floors[0], max: floors[1] },
    roomsPerFloor: n,
    sides: { even, odd, street },
    elevatorNear: extra.elevatorNear ?? [mid - 1, mid, mid + 1, mid + 2],
    iceMachineNear: extra.iceMachineNear ?? [mid - 4, mid - 3],
    stairsNear: extra.stairsNear ?? [1, n],
    housekeepingNear: extra.housekeepingNear ?? [mid + 5, mid + 6],
    cornerRooms: extra.cornerRooms ?? [1, 2, n - 1, n],
    numberFormat: 'floor+2',
  };
}

const s = (label: string, view: SideInfo['view']): SideInfo => ({ label, view });

interface Def {
  city: string;
  slug: string;
  name: string;
  neighborhood: string;
  tier: PriceTier;
  gradient: [string, string];
  lat: number;
  lng: number;
  layout: HotelLayout;
  amenities: string[];
}

const defs: Def[] = [
  // ── Las Vegas ──
  {
    city: 'las-vegas', slug: 'the-meridian-tower', name: 'The Meridian Tower', neighborhood: 'Center Strip', tier: 3,
    gradient: ['#FF6B6B', '#5B4BFF'], lat: 36.1162, lng: -115.1745,
    // Hero hotel — exact config from docs/07 + DECISIONS D4/D5.
    layout: layout([3, 30], 36, s('Mountain side', 'mountain'), s('Strip side', 'strip'), 'even', {
      cornerRooms: [1, 2, 31, 32, 33, 34],
      iceMachineNear: [14, 15],
      elevatorNear: [17, 18, 19, 20],
      stairsNear: [1, 36],
      housekeepingNear: [24, 25],
    }),
    amenities: ['Pool', 'Casino', 'Spa', 'Gym'],
  },
  {
    city: 'las-vegas', slug: 'desert-bloom-resort', name: 'Desert Bloom Resort', neighborhood: 'South Strip', tier: 2,
    gradient: ['#F59E0B', '#DB2777'], lat: 36.0925, lng: -115.1735,
    layout: layout([2, 18], 30, s('Pool side', 'pool'), s('Strip side', 'strip'), 'odd'),
    amenities: ['Pool', 'Casino', 'Buffet'],
  },
  {
    city: 'las-vegas', slug: 'neon-palms-hotel', name: 'Neon Palms Hotel', neighborhood: 'Downtown', tier: 1,
    gradient: ['#22D3EE', '#9333EA'], lat: 36.1699, lng: -115.1428,
    layout: layout([2, 12], 24, s('Courtyard side', 'courtyard'), s('Fremont side', 'city'), 'odd'),
    amenities: ['Pool', 'Bar'],
  },
  // ── New York ──
  {
    city: 'new-york', slug: 'the-halston-grand', name: 'The Halston Grand', neighborhood: 'Midtown East', tier: 4,
    gradient: ['#1E1A4D', '#C084FC'], lat: 40.7527, lng: -73.9772,
    layout: layout([3, 26], 22, s('Avenue side', 'city'), s('Courtyard side', 'courtyard'), 'even'),
    amenities: ['Spa', 'Restaurant', 'Gym'],
  },
  {
    city: 'new-york', slug: 'hudson-loft-hotel', name: 'Hudson Loft Hotel', neighborhood: 'Chelsea', tier: 3,
    gradient: ['#0EA5E9', '#F97316'], lat: 40.7465, lng: -74.0014,
    layout: layout([2, 14], 20, s('River side', 'water'), s('Street side', 'city'), 'odd'),
    amenities: ['Rooftop bar', 'Gym'],
  },
  {
    city: 'new-york', slug: 'midtown-lantern', name: 'Midtown Lantern', neighborhood: 'Times Square', tier: 2,
    gradient: ['#EF4444', '#3A2DD6'], lat: 40.7577, lng: -73.9857,
    layout: layout([3, 22], 26, s('Square side', 'city'), s('Back side', 'wall'), 'even'),
    amenities: ['Bar', 'Gym'],
  },
  // ── Chicago ──
  {
    city: 'chicago', slug: 'the-lakeview-ashby', name: 'The Lakeview Ashby', neighborhood: 'Streeterville', tier: 3,
    gradient: ['#0EA5E9', '#1E1A4D'], lat: 41.8925, lng: -87.6185,
    // Hero hotel — DECISIONS D1/D4: 32 rooms/floor, odd = Lake side.
    layout: layout([2, 24], 32, s('City side', 'city'), s('Lake side', 'water'), 'even', {
      cornerRooms: [1, 2, 31, 32],
      iceMachineNear: [12, 13],
      elevatorNear: [15, 16, 17, 18],
      housekeepingNear: [22, 23],
    }),
    amenities: ['Pool', 'Restaurant', 'Gym'],
  },
  {
    city: 'chicago', slug: 'riverwalk-commons', name: 'Riverwalk Commons', neighborhood: 'River North', tier: 2,
    gradient: ['#10B981', '#3A2DD6'], lat: 41.8885, lng: -87.6298,
    layout: layout([2, 16], 28, s('River side', 'water'), s('Street side', 'city'), 'odd'),
    amenities: ['Bar', 'Gym'],
  },
  {
    city: 'chicago', slug: 'the-loop-ironworks', name: 'The Loop Ironworks', neighborhood: 'The Loop', tier: 3,
    gradient: ['#64748B', '#F59E0B'], lat: 41.8807, lng: -87.6319,
    layout: layout([3, 20], 24, s('Train side', 'city'), s('Courtyard side', 'courtyard'), 'even'),
    amenities: ['Restaurant', 'Gym'],
  },
  // ── Miami ──
  {
    city: 'miami', slug: 'coral-tide-beach-hotel', name: 'Coral Tide Beach Hotel', neighborhood: 'South Beach', tier: 3,
    gradient: ['#F472B6', '#22D3EE'], lat: 25.7826, lng: -80.1301,
    layout: layout([2, 14], 30, s('Ocean side', 'water'), s('Bay side', 'city'), 'odd'),
    amenities: ['Beach', 'Pool', 'Bar'],
  },
  {
    city: 'miami', slug: 'the-biscayne-glass', name: 'The Biscayne Glass', neighborhood: 'Brickell', tier: 4,
    gradient: ['#06B6D4', '#1E1A4D'], lat: 25.7617, lng: -80.1918,
    layout: layout([4, 30], 20, s('Bay side', 'water'), s('City side', 'city'), 'odd'),
    amenities: ['Infinity pool', 'Spa', 'Gym'],
  },
  {
    city: 'miami', slug: 'palmetto-house', name: 'Palmetto House', neighborhood: 'Wynwood', tier: 2,
    gradient: ['#84CC16', '#F97316'], lat: 25.8009, lng: -80.1994,
    layout: layout([2, 8], 22, s('Pool side', 'pool'), s('Street side', 'city'), 'odd'),
    amenities: ['Pool', 'Café'],
  },
  // ── Orlando ──
  {
    city: 'orlando', slug: 'parkside-family-suites', name: 'Parkside Family Suites', neighborhood: 'Lake Buena Vista', tier: 2,
    gradient: ['#F59E0B', '#10B981'], lat: 28.3772, lng: -81.5197,
    layout: layout([2, 10], 34, s('Pool side', 'pool'), s('Parking side', 'parking'), 'odd'),
    amenities: ['Pool', 'Kids club', 'Shuttle'],
  },
  {
    city: 'orlando', slug: 'lake-eola-inn', name: 'Lake Eola Inn', neighborhood: 'Downtown', tier: 2,
    gradient: ['#38BDF8', '#A855F7'], lat: 28.5436, lng: -81.3729,
    layout: layout([2, 12], 20, s('Lake side', 'water'), s('Street side', 'city'), 'odd'),
    amenities: ['Café', 'Gym'],
  },
  {
    city: 'orlando', slug: 'the-citrus-crown', name: 'The Citrus Crown', neighborhood: 'International Drive', tier: 3,
    gradient: ['#FB923C', '#E11D48'], lat: 28.4505, lng: -81.4713,
    layout: layout([3, 19], 36, s('Park side', 'pool'), s('Drive side', 'city'), 'odd'),
    amenities: ['Pool', 'Spa', 'Restaurant'],
  },
  // ── Nashville ──
  {
    city: 'nashville', slug: 'the-broadway-ballad', name: 'The Broadway Ballad', neighborhood: 'Lower Broadway', tier: 3,
    gradient: ['#FB923C', '#7C3AED'], lat: 36.1612, lng: -86.7775,
    layout: layout([2, 16], 26, s('River side', 'water'), s('Broadway side', 'city'), 'odd'),
    amenities: ['Rooftop bar', 'Live music'],
  },
  {
    city: 'nashville', slug: 'gulch-hotel-and-hall', name: 'Gulch Hotel & Hall', neighborhood: 'The Gulch', tier: 3,
    gradient: ['#14B8A6', '#1E1A4D'], lat: 36.1522, lng: -86.7848,
    layout: layout([2, 14], 24, s('Skyline side', 'city'), s('Rail side', 'wall'), 'odd'),
    amenities: ['Restaurant', 'Gym'],
  },
  {
    city: 'nashville', slug: 'music-row-house', name: 'Music Row House', neighborhood: 'Music Row', tier: 1,
    gradient: ['#EAB308', '#BE185D'], lat: 36.1497, lng: -86.7934,
    layout: layout([2, 6], 20, s('Garden side', 'courtyard'), s('Street side', 'city'), 'odd'),
    amenities: ['Café', 'Free parking'],
  },
];

export const hotels: Hotel[] = defs.map((d) => ({
  id: `${d.city}-${d.slug}`,
  cityId: d.city,
  name: d.name,
  neighborhood: d.neighborhood,
  priceTier: d.tier,
  gradient: d.gradient,
  lat: d.lat,
  lng: d.lng,
  layout: d.layout,
  amenities: d.amenities,
}));

export const MERIDIAN_ID = 'las-vegas-the-meridian-tower';
export const LAKEVIEW_ID = 'chicago-the-lakeview-ashby';
