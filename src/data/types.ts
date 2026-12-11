/** Core domain types — see docs/07-data-model-and-mock-data.md and docs/DECISIONS.md. */

export type Verdict = 'good' | 'bad' | 'ugly';
export type Sentiment = 'positive' | 'negative';
export type Category =
  | 'noise'
  | 'cleanliness'
  | 'view'
  | 'bed'
  | 'bathroom'
  | 'climate'
  | 'wifi'
  | 'space';
export type TagCategory = Category | 'location' | 'accessibility';
export type RoomType = 'king' | 'double_queen' | 'suite' | 'accessible_king' | 'studio';
export type ViewType =
  | 'city'
  | 'water'
  | 'strip'
  | 'mountain'
  | 'pool'
  | 'courtyard'
  | 'wall'
  | 'parking';
export type TripType = 'business' | 'leisure' | 'family' | 'couple' | 'solo';
export type PriceTier = 1 | 2 | 3 | 4;
export type Rating = 1 | 2 | 3 | 4 | 5;
export type Lens = 'overall' | 'noise' | 'view' | 'cleanliness' | 'climate' | 'bed';
export type Amenity = 'elevator' | 'ice' | 'stairs' | 'housekeeping';

export interface City {
  id: string;
  name: string;
  state: string;
  gradient: [string, string];
  lat: number;
  lng: number;
}

export interface SideInfo {
  label: string;
  view: ViewType;
}

export interface HotelLayout {
  floors: { min: number; max: number };
  roomsPerFloor: number;
  sides: { even: SideInfo; odd: SideInfo; street: 'even' | 'odd' };
  elevatorNear: number[];
  iceMachineNear: number[];
  stairsNear: number[];
  housekeepingNear: number[];
  cornerRooms: number[];
  numberFormat: 'floor+2';
}

export interface Hotel {
  id: string;
  cityId: string;
  name: string;
  neighborhood: string;
  priceTier: PriceTier;
  gradient: [string, string];
  lat: number;
  lng: number;
  layout: HotelLayout;
  amenities: string[];
}

export interface Room {
  id: string;
  hotelId: string;
  number: string;
  floor: number;
  index: number;
  type: RoomType;
  view: ViewType;
  sizeSqFt: number;
  near: Amenity[];
  isCorner: boolean;
}

export type ReportStatus = 'live' | 'scheduled' | 'draft';

export interface Report {
  id: string;
  roomId: string;
  authorId: string;
  verdict: Verdict;
  tags: string[];
  ratings: Partial<Record<Category, Rating>>;
  note?: string;
  photos: string[];
  /** 'YYYY-MM' — never an exact day. */
  stayMonth: string;
  tripType?: TripType;
  createdAt: string;
  status: ReportStatus;
  /** For scheduled reports: ISO date after which the report goes live (checkout). */
  publishAfter?: string;
  helpfulCount: number;
  /** Free-text custom tags ("+ Something else"). */
  customTags?: string[];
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
  id: string;
  label: string;
  category: TagCategory;
  sentiment: Sentiment;
  icon: string;
}

export interface Tip {
  id: string;
  hotelId: string;
  authorId: string;
  text: string;
  upvotes: number;
  createdAt: string;
}

export interface UpcomingStay {
  hotelId: string;
  checkIn: string;
  checkOut: string;
}

export interface User {
  id: string;
  handle: string;
  points: number;
  badges: string[];
  priorities: Category[];
  savedRoomIds: string[];
  savedHotelIds: string[];
  compareRoomIds: string[];
  recentHotelIds: string[];
  upcomingStay?: UpcomingStay;
}

/** A public author profile (seeded fictional users + "me"). */
export interface Author {
  id: string;
  handle: string;
  points: number;
}

export interface TagStat {
  tagId: string;
  /** Reports with this tag + "still true" confirmations. */
  count: number;
  stillTrue: number;
  fixedCount: number;
  lastConfirmedAt: string;
  likelyFixed: boolean;
}

export interface TrendPoint {
  month: string;
  score: number;
}

export type Confidence = 'low' | 'medium' | 'high';

/** Derived (computed, never stored). */
export interface RoomSummary {
  room: Room;
  score: number | null;
  verdict: Verdict | null;
  counts: { good: number; bad: number; ugly: number };
  categoryScores: Partial<Record<Category, number>>;
  topTags: TagStat[];
  reportCount: number;
  lastReportedAt: string | null;
  trend: TrendPoint[];
  trendNote: string | null;
  summaryLine: string;
  confidence: Confidence;
  hasPhotos: boolean;
}

export interface CityWithStats extends City {
  hotelCount: number;
  reportCount: number;
}

export interface HotelWithStats extends Hotel {
  cityName: string;
  score: number | null;
  counts: { good: number; bad: number; ugly: number };
  reportCount: number;
  reportedRoomCount: number;
  roomCount: number;
  bestRoom: { id: string; number: string } | null;
  /** Score change over the last 90 days (for "Most improved"). */
  improvement: number;
  goodRoomCount: number;
}

export interface ReportWithAuthor extends Report {
  author: Author;
  room: Room;
  hotelName: string;
}

export interface TipWithAuthor extends Tip {
  author: Author;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface Level {
  name: string;
  min: number;
}

export interface Notification {
  id: string;
  kind: 'confirmations' | 'saved_changed' | 'badge' | 'helpful' | 'tip';
  text: string;
  createdAt: string;
  link?: string;
}

export interface ReportDraft {
  hotelId?: string;
  roomNumber?: string;
  stayMonth?: string;
  tripType?: TripType;
  verdict?: Verdict;
  tags: string[];
  customTags: string[];
  /** Tag ids the user agreed with from "Others said…" (count as confirmations). */
  agreedTags: string[];
  ratings: Partial<Record<Category, Rating>>;
  note: string;
  photos: string[];
  stayingNow: boolean;
}

export interface SubmitResult {
  report: Report;
  pointsEarned: number;
  breakdown: Array<{ label: string; points: number }>;
  newBadges: string[];
  levelUp?: string;
}
