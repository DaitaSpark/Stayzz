import type { ReportDraft } from '@/data/types';
import { HotelStep } from './HotelStep';
import { RoomStep } from './RoomStep';
import { validateRoom } from './validation';
import { VerdictStep } from './VerdictStep';
import { TagsStep } from './TagsStep';
import { RatingsStep } from './RatingsStep';
import { NoteStep } from './NoteStep';
import { ReviewStep } from './ReviewStep';
import { monthKey, monthKeyOffset } from '@/lib/dates';
import type { StepProps } from './types';

export interface StepDef {
  title: string;
  Component: (p: StepProps) => JSX.Element;
  optional?: boolean;
  valid: (d: ReportDraft) => boolean;
}

const monthOk = (m?: string) => {
  const now = new Date();
  return !!m && m <= monthKey(now) && m >= monthKeyOffset(now, 36);
};

/** The 7 steps of docs/05 with their validation rules. */
export const STEPS: StepDef[] = [
  { title: 'Which hotel?', Component: HotelStep, valid: (d) => !!d.hotelId },
  { title: 'Which room?', Component: RoomStep, valid: (d) => validateRoom(d.hotelId, d.roomNumber).ok && monthOk(d.stayMonth) },
  { title: 'How was it?', Component: VerdictStep, valid: (d) => !!d.verdict },
  { title: 'What stood out?', Component: TagsStep, valid: (d) => d.tags.length + d.customTags.length + d.agreedTags.length > 0 },
  { title: 'Rate the details', Component: RatingsStep, optional: true, valid: () => true },
  { title: 'Add a note & photos', Component: NoteStep, optional: true, valid: () => true },
  { title: 'Review & submit', Component: ReviewStep, valid: () => true },
];
