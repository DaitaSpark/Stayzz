import { useState } from 'react';
import { Copy, Mail, MessageSquareQuote } from 'lucide-react';
import type { Hotel, RoomSummary } from '@/data/types';
import { Button } from './Button';
import { SegmentedControl } from './SegmentedControl';
import { frontDeskScript, type ScriptMode, type ScriptTone } from '@/lib/scripts';
import { useCopy } from '@/lib/useCopy';
import { useUserStore } from '@/store/userStore';
import { cn } from '@/lib/cn';

/** "Ask the front desk": generated script with Copy, Email and a Polite/Direct toggle. */
export function RequestScriptCard({ room, hotel, mode }: { room: RoomSummary; hotel: Pick<Hotel, 'id' | 'name'>; mode: ScriptMode }) {
  const [tone, setTone] = useState<ScriptTone>('polite');
  const stay = useUserStore((s) => s.upcomingStay);
  const checkIn = stay?.hotelId === hotel.id ? stay.checkIn : undefined;
  const text = frontDeskScript(room, hotel, mode, tone, checkIn);
  const copy = useCopy();
  const subject = mode === 'request' ? `Room request: ${room.room.number}` : 'Room request for my upcoming stay';
  return (
    <section className={cn('rounded-card p-4 shadow-card', mode === 'request' ? 'bg-good-soft' : 'bg-ugly-soft')} aria-labelledby="script-h">
      <div className="flex items-center gap-2">
        <MessageSquareQuote className={cn('h-5 w-5', mode === 'request' ? 'text-good-ink' : 'text-ugly-ink')} aria-hidden />
        <h2 id="script-h" className="text-h3">
          {mode === 'request' ? 'Ask for this room' : 'Ask to avoid this room'}
        </h2>
      </div>
      <SegmentedControl<ScriptTone>
        label="Tone"
        size="sm"
        className="mt-3"
        value={tone}
        onChange={setTone}
        options={[
          { value: 'polite', label: 'Polite' },
          { value: 'direct', label: 'Direct' },
        ]}
      />
      <blockquote className="mt-3 rounded-2xl bg-surface p-3 text-[15px] leading-[22px] text-ink" aria-live="polite">
        “{text}”
      </blockquote>
      <div className="mt-3 flex gap-2">
        <Button block icon={<Copy className="h-4 w-4" aria-hidden />} onClick={() => copy(text, 'Copied — paste it in your booking note')}>
          Copy request
        </Button>
        <a
          href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-btn bg-surface bg-surface-grad shadow-key px-4 font-semibold text-ink"
        >
          <Mail className="h-4 w-4" aria-hidden />
          Email it
        </a>
      </div>
    </section>
  );
}
