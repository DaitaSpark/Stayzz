import { TagPicker } from '@/components/TagPicker';
import { useRepo } from '@/lib/useAsync';
import * as repo from '@/data/repo';
import type { StepProps } from './types';

/** Step 4 — What stood out? At least one tag. */
export function TagsStep({ draft, update }: StepProps) {
  const existing = draft.hotelId && draft.roomNumber ? repo.findRoomNow(draft.hotelId, draft.roomNumber) : undefined;
  const room = useRepo(() => (existing && existing.reportCount > 0 ? repo.getRoom(existing.room.id) : Promise.resolve(null)), [existing?.room.id]);
  const stats = (room.data?.topTags ?? []).filter((t) => !t.likelyFixed).slice(0, 6);
  return (
    <TagPicker
      verdict={draft.verdict}
      existingTags={stats}
      value={draft.tags}
      onChange={(tags) => update({ tags })}
      agreed={draft.agreedTags}
      onAgreedChange={(agreedTags) => update({ agreedTags })}
      custom={draft.customTags}
      onCustomChange={(customTags) => update({ customTags })}
    />
  );
}
