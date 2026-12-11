import type { Tag, TagCategory } from '../types';

type Row = [id: string, label: string, sentiment: 'positive' | 'negative', icon: string];

const lib: Record<TagCategory, Row[]> = {
  noise: [
    ['dead-quiet', 'Dead quiet', 'positive', 'VolumeX'],
    ['good-soundproofing', 'Good soundproofing', 'positive', 'Shield'],
    ['elevator-noise', 'Elevator noise', 'negative', 'ArrowUpDown'],
    ['ice-machine', 'Ice machine', 'negative', 'Snowflake'],
    ['street-noise', 'Street noise', 'negative', 'Car'],
    ['thin-walls', 'Thin walls', 'negative', 'Volume2'],
    ['connecting-door-noise', 'Connecting door noise', 'negative', 'DoorOpen'],
    ['hvac-rattle', 'HVAC rattle', 'negative', 'Fan'],
    ['construction', 'Construction', 'negative', 'Hammer'],
  ],
  view: [
    ['great-view', 'Great view', 'positive', 'Mountain'],
    ['corner-room', 'Corner room', 'positive', 'Square'],
    ['water-view', 'Water view', 'positive', 'Waves'],
    ['city-view', 'City view', 'positive', 'Building2'],
    ['sunrise-sunset', 'Sunrise/sunset', 'positive', 'Sunrise'],
    ['wall-view', 'Wall view', 'negative', 'BrickWall'],
    ['parking-lot-view', 'Parking lot view', 'negative', 'ParkingSquare'],
    ['blocked-view', 'Blocked view', 'negative', 'EyeOff'],
  ],
  cleanliness: [
    ['spotless', 'Spotless', 'positive', 'Sparkles'],
    ['fresh-linens', 'Fresh linens', 'positive', 'Shirt'],
    ['musty-smell', 'Musty smell', 'negative', 'Wind'],
    ['stains', 'Stains', 'negative', 'Droplet'],
    ['dusty', 'Dusty', 'negative', 'CloudFog'],
    ['smoke-smell', 'Smoke smell', 'negative', 'Cigarette'],
    ['pests', 'Pests', 'negative', 'Bug'],
  ],
  bed: [
    ['comfy-bed', 'Comfy bed', 'positive', 'BedDouble'],
    ['great-pillows', 'Great pillows', 'positive', 'Cloud'],
    ['saggy-mattress', 'Saggy mattress', 'negative', 'BedDouble'],
    ['squeaky-bed', 'Squeaky bed', 'negative', 'AudioLines'],
    ['small-bed', 'Small bed', 'negative', 'BedSingle'],
  ],
  bathroom: [
    ['great-shower', 'Great shower', 'positive', 'ShowerHead'],
    ['strong-water-pressure', 'Strong water pressure', 'positive', 'Gauge'],
    ['bathtub', 'Bathtub', 'positive', 'Bath'],
    ['weak-water-pressure', 'Weak water pressure', 'negative', 'ShowerHead'],
    ['hot-water-issues', 'Hot water issues', 'negative', 'ThermometerSnowflake'],
    ['mold', 'Mold', 'negative', 'Biohazard'],
    ['slow-drain', 'Slow drain', 'negative', 'Droplets'],
  ],
  climate: [
    ['ac-works-great', 'AC works great', 'positive', 'AirVent'],
    ['windows-open', 'Windows open', 'positive', 'AppWindow'],
    ['ac-broken', 'AC broken', 'negative', 'ThermometerSun'],
    ['too-hot', 'Too hot', 'negative', 'Flame'],
    ['too-cold', 'Too cold', 'negative', 'Snowflake'],
    ['loud-ac', 'Loud AC', 'negative', 'Fan'],
  ],
  wifi: [
    ['fast-wifi', 'Fast Wi‑Fi', 'positive', 'Wifi'],
    ['plenty-of-outlets', 'Plenty of outlets', 'positive', 'Plug'],
    ['weak-wifi', 'Weak Wi‑Fi', 'negative', 'WifiOff'],
    ['dead-outlets', 'Dead outlets', 'negative', 'PlugZap'],
    ['tv-broken', 'TV broken', 'negative', 'TvMinimal'],
  ],
  space: [
    ['spacious', 'Spacious', 'positive', 'Maximize2'],
    ['lots-of-light', 'Lots of light', 'positive', 'Sun'],
    ['blackout-curtains', 'Blackout curtains', 'positive', 'Moon'],
    ['cramped', 'Cramped', 'negative', 'Minimize2'],
    ['dark', 'Dark', 'negative', 'MoonStar'],
    ['curtains-leak-light', 'Curtains leak light', 'negative', 'SunDim'],
  ],
  location: [
    ['close-to-elevator', 'Close to elevator', 'positive', 'ArrowUpDown'],
    ['away-from-elevator', 'Away from elevator', 'positive', 'MoveHorizontal'],
    ['long-walk', 'Long walk', 'negative', 'Footprints'],
    ['near-housekeeping', 'Near housekeeping', 'negative', 'SprayCan'],
  ],
  accessibility: [
    ['roll-in-shower', 'Roll-in shower', 'positive', 'Accessibility'],
    ['grab-bars', 'Grab bars', 'positive', 'Grip'],
    ['step-into-tub', 'Step into tub', 'negative', 'Bath'],
    ['narrow-doorway', 'Narrow doorway', 'negative', 'DoorClosed'],
  ],
};

/** The full tag library (docs/05-report-flow.md). */
export const tags: Tag[] = (Object.keys(lib) as TagCategory[]).flatMap((category) =>
  lib[category].map(([id, label, sentiment, icon]) => ({ id, label, category, sentiment, icon })),
);

export const tagById: Record<string, Tag> = Object.fromEntries(tags.map((t) => [t.id, t]));

export const tagCategoryLabels: Record<TagCategory, string> = {
  noise: 'Noise',
  view: 'View',
  cleanliness: 'Cleanliness',
  bed: 'Bed',
  bathroom: 'Bathroom',
  climate: 'Climate',
  wifi: 'Wi‑Fi & Tech',
  space: 'Space & Light',
  location: 'Location in hotel',
  accessibility: 'Accessibility',
};

export const tagCategoryOrder: TagCategory[] = [
  'noise', 'view', 'cleanliness', 'bed', 'bathroom', 'climate', 'wifi', 'space', 'location', 'accessibility',
];
