import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { MessageSquareOff } from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { ChipGroup } from '@/components/ChipGroup';
import { Select } from '@/components/Select';
import { ReportCard } from '@/components/ReportCard';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { useRepo } from '@/lib/useAsync';
import * as repo from '@/data/repo';

type Filter = 'all' | 'good' | 'bad' | 'ugly' | 'photos';

/** S6 — All reports for a room, filterable and sortable. */
export default function RoomReportsScreen() {
  const { roomId = '' } = useParams();
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<'newest' | 'helpful'>('newest');
  const room = useRepo(() => repo.getRoom(roomId), [roomId]);
  const list = useRepo(() => repo.listReports(roomId, { filter, sort }), [roomId, filter, sort]);
  return (
    <>
      <TopBar heading title={room.data ? `Room ${room.data.room.number} · Reports` : 'Reports'} />
      <div className="sticky top-14 z-20 space-y-2 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur">
        <ChipGroup<Filter>
          label="Filter reports"
          single
          value={[filter]}
          onChange={(v) => setFilter(v[0] ?? 'all')}
          options={[
            { value: 'all', label: 'All' },
            { value: 'good', label: 'Good' },
            { value: 'bad', label: 'Bad' },
            { value: 'ugly', label: 'Ugly' },
            { value: 'photos', label: 'With photos' },
          ]}
        />
        <Select label="Sort" value={sort} onChange={setSort} options={[{ value: 'newest', label: 'Newest' }, { value: 'helpful', label: 'Most helpful' }]} />
      </div>
      <div className="space-y-3 p-4" aria-live="polite">
        {!list.data ? (
          Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-44 rounded-card" />)
        ) : list.data.length === 0 ? (
          <EmptyState icon={MessageSquareOff} title="No reports match" body="Try another filter." />
        ) : (
          list.data.map((r) => <ReportCard key={r.id} report={r} />)
        )}
      </div>
    </>
  );
}
