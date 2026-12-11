import { useState } from 'react';
import { Lightbulb, Plus, ThumbsUp } from 'lucide-react';
import type { HotelWithStats } from '@/data/types';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/useToast';
import { useRepo } from '@/lib/useAsync';
import { timeAgo } from '@/lib/dates';
import { levelFor } from '@/data/rewards';
import * as repo from '@/data/repo';
import { cn } from '@/lib/cn';
import { AddTipSheet } from './AddTipSheet';

/** Hotel → Tips: crowd tips ranked by upvotes, "Helpful" vote, add-a-tip sheet. */
export function TipsTab({ hotel }: { hotel: HotelWithStats; initialFloor?: number }) {
  const tips = useRepo(() => repo.listTips(hotel.id), [hotel.id]);
  const [adding, setAdding] = useState(false);
  const toast = useToast();
  const vote = async (id: string) => {
    if (repo.hasVotedTip(id)) return;
    await repo.upvoteTip(id);
    toast.show('Thanks — marked helpful');
  };
  return (
    <div className="space-y-4">
      <Button block onClick={() => setAdding(true)} icon={<Plus className="h-5 w-5" aria-hidden />}>Add a tip (+10 pts)</Button>
      {!tips.data ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-card" />)}</div>
      ) : tips.data.length === 0 ? (
        <EmptyState icon={Lightbulb} title="No tips yet" body="Know a trick for getting a good room here? Share it." />
      ) : (
        <ul className="space-y-2">
          {tips.data.map((t) => {
            const voted = repo.hasVotedTip(t.id);
            const mine = t.authorId === 'me';
            return (
              <li key={t.id} className="card p-4">
                <p className="text-[15px] leading-snug">{t.text}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Avatar handle={t.author.handle} size={28} />
                  <span className="min-w-0 flex-1 truncate text-[13px] text-ink-2">
                    <strong className="font-semibold text-ink">{mine ? 'You' : t.author.handle}</strong> · {levelFor(t.author.points).level.name} · {timeAgo(t.createdAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => vote(t.id)}
                    disabled={voted || mine}
                    aria-pressed={voted}
                    aria-label={`Helpful, ${t.upvotes} votes`}
                    className={cn('inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold', voted ? 'border-brand bg-brand-soft text-brand-ink' : 'border-line text-ink-2', mine && 'opacity-60')}
                  >
                    <ThumbsUp className={cn('h-4 w-4', voted && 'fill-current')} aria-hidden />
                    <span className="tnum">{t.upvotes}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <AddTipSheet open={adding} onClose={() => setAdding(false)} hotel={hotel} />
    </div>
  );
}
