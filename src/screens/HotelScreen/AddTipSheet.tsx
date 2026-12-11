import { useState } from 'react';
import type { HotelWithStats } from '@/data/types';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { useToast } from '@/components/useToast';
import { useRewards, useUserSnap } from '@/lib/useRewards';
import * as repo from '@/data/repo';

const MAX = 280;

/** Simple textarea sheet to post a tip for this hotel. */
export function AddTipSheet({ open, onClose, hotel }: { open: boolean; onClose: () => void; hotel: HotelWithStats }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const snap = useUserSnap();
  const reward = useRewards();
  const toast = useToast();
  const ok = text.trim().length >= 10;
  const post = async () => {
    setBusy(true);
    try {
      const r = await repo.addTip(hotel.id, text, snap);
      reward(r, `Tip posted · +${r.pointsEarned} pts`);
      setText('');
      onClose();
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not post tip', { tone: 'ugly' });
    } finally {
      setBusy(false);
    }
  };
  return (
    <BottomSheet open={open} onClose={onClose} title={`Tip for ${hotel.name}`}>
      <label htmlFor="tip" className="mb-2 block text-[13px] font-semibold text-ink-2">Your tip</label>
      <textarea
        id="tip"
        rows={4}
        maxLength={MAX}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. Ask for an odd-numbered room above floor 20 for the Strip view."
        className="w-full resize-none rounded-card border border-line bg-surface p-3 outline-none focus:border-brand focus:ring-2 focus:ring-brand/25"
      />
      <p className="mt-1 flex justify-between text-[13px] text-ink-2"><span>At least 10 characters. No names or room-occupancy info.</span><span className="tnum">{text.length}/{MAX}</span></p>
      <Button block size="lg" className="mt-4" disabled={!ok} loading={busy} onClick={post}>Post tip</Button>
    </BottomSheet>
  );
}
