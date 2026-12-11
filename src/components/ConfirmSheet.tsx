import { useState } from 'react';
import { Check, HelpCircle, Wrench } from 'lucide-react';
import type { TagStat } from '@/data/types';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { tagById } from '@/data/seed/tags';
import { timeAgo } from '@/lib/dates';
import * as repo from '@/data/repo';
import { useRewards, useUserSnap } from '@/lib/useRewards';
import { useToast } from './useToast';
import { cn } from '@/lib/cn';

/** Waze-style "Still true?" micro-flow for one tag on one room. */
export function ConfirmSheet({ roomId, stat, onClose }: { roomId: string; stat: TagStat | null; onClose: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const reward = useRewards();
  const user = useUserSnap();
  const toast = useToast();
  const tag = stat ? tagById[stat.tagId] : undefined;
  const done = stat ? repo.hasConfirmed(roomId, stat.tagId) : false;
  const positive = tag?.sentiment === 'positive';
  const label = tag?.label ?? stat?.tagId ?? '';

  const act = async (kind: 'still_true' | 'fixed') => {
    if (!stat) return;
    setBusy(kind);
    try {
      const r = await repo.confirmTag(roomId, stat.tagId, kind, user);
      reward(r, '+5 pts — thanks!');
      onClose();
    } catch (e) {
      toast.show(e instanceof repo.AlreadyConfirmedError ? 'You already confirmed this' : 'Something went wrong', { tone: 'neutral' });
    } finally {
      setBusy(null);
    }
  };

  return (
    <BottomSheet open={!!stat} onClose={onClose} title={`${label} — still true?`}>
      {stat && (
        <div className="space-y-3 pb-2">
          <p className="text-ink-2">
            {stat.count} guest{stat.count === 1 ? '' : 's'} said so · last confirmed {timeAgo(stat.lastConfirmedAt)}
            {stat.fixedCount > 0 && ` · ${stat.fixedCount} say it’s ${positive ? 'gone' : 'fixed'}`}
          </p>
          {done ? (
            <p className="flex items-center gap-2 rounded-btn bg-brand-soft p-3 font-semibold text-brand-ink" role="status">
              <Check className="h-5 w-5" aria-hidden /> You already confirmed this. Thanks!
            </p>
          ) : (
            <>
              <Button
                block
                size="lg"
                variant="secondary"
                loading={busy === 'still_true'}
                className={cn('border-2', positive ? 'border-good text-good-ink' : 'border-ugly text-ugly-ink')}
                icon={<Check className="h-5 w-5" aria-hidden />}
                onClick={() => act('still_true')}
              >
                Still true
              </Button>
              <Button block size="lg" variant="secondary" loading={busy === 'fixed'} icon={<Wrench className="h-5 w-5" aria-hidden />} onClick={() => act('fixed')}>
                {positive ? 'Not anymore' : 'Fixed now'}
              </Button>
              <Button block size="lg" variant="ghost" icon={<HelpCircle className="h-5 w-5" aria-hidden />} onClick={onClose}>
                Didn’t notice
              </Button>
              <p className="text-center text-[12px] text-ink-2">One tap earns +5 pts. One confirmation per tag.</p>
            </>
          )}
        </div>
      )}
    </BottomSheet>
  );
}
