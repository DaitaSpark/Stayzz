import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

/** Soft icon circle + title + body + optional CTA. Encouraging tone. */
export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
        <Icon className="h-8 w-8" aria-hidden />
      </div>
      <h2 className="text-h3">{title}</h2>
      {body && <p className="max-w-[300px] text-ink-2">{body}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
