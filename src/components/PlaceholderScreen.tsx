import { Construction } from 'lucide-react';
import { TopBar } from './TopBar';

/** Temporary screen used while a route is not yet built. */
export function PlaceholderScreen({ title, note, back = true }: { title: string; note?: string; back?: boolean }) {
  return (
    <>
      <TopBar title={title} onBack={back ? undefined : false} />
      <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
          <Construction className="h-8 w-8" aria-hidden />
        </div>
        <h2 className="text-h2">{title}</h2>
        <p className="text-ink-2">{note ?? 'This screen is coming in a later phase.'}</p>
      </div>
    </>
  );
}
