import { TopBar } from '@/components/TopBar';
import { Skeleton } from '@/components/Skeleton';
import { useRepo } from '@/lib/useAsync';
import * as repo from '@/data/repo';
import { state } from '@/data/world';

const HEROES = [
  'las-vegas-the-meridian-tower-2214',
  'las-vegas-the-meridian-tower-2231',
  'las-vegas-the-meridian-tower-1108',
  'las-vegas-the-meridian-tower-0412',
  'las-vegas-the-meridian-tower-1626',
  'chicago-the-lakeview-ashby-1731',
  'chicago-the-lakeview-ashby-0907',
  'chicago-the-lakeview-ashby-1219',
];

/** Temporary data sanity screen (Phase 1). */
export default function DebugScreen() {
  const { data, loading } = useRepo(() => Promise.all(HEROES.map((id) => repo.getRoom(id))), []);
  const s = state();
  const counts = [
    ['Cities', s.world.cities.length],
    ['Hotels', s.world.hotels.length],
    ['Rooms', s.world.rooms.length],
    ['Reports', s.world.reports.length + s.user.reports.length],
    ['Confirmations', s.world.confirmations.length + s.user.confirmations.length],
    ['Tips', s.world.tips.length + s.user.tips.length],
    ['Users', s.world.authors.length],
  ] as const;
  return (
    <>
      <TopBar title="Debug" />
      <div className="space-y-4 p-4">
        <section className="card p-4">
          <h2 className="mb-2 text-h3">World</h2>
          <dl className="grid grid-cols-2 gap-1 text-caption">
            {counts.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-ink-2">{k}</dt>
                <dd className="tnum text-right font-semibold">{v.toLocaleString()}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="card p-4">
          <h2 className="mb-2 text-h3">Hero rooms</h2>
          {loading || !data ? (
            <Skeleton className="h-40" />
          ) : (
            <ul className="space-y-2 text-caption">
              {data.map((r) => (
                <li key={r.room.id} className="border-b border-line pb-2 last:border-0">
                  <b>{r.room.number}</b> · score {r.score ?? '—'} · {r.verdict ?? 'no data'} · {r.reportCount} reports
                  <div className="text-ink-2">{r.summaryLine}</div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
