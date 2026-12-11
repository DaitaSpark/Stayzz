import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/** Section with an h2 title and optional "See all" link / trailing action. */
export function Section({ title, to, linkLabel = 'See all', action, children, id }: { title: ReactNode; to?: string; linkLabel?: string; action?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section className="mt-6" aria-labelledby={id}>
      <div className="mb-3 flex items-center justify-between gap-2 px-4">
        <h2 id={id} className="text-h2">
          {title}
        </h2>
        {to && (
          <Link to={to} className="inline-flex min-h-[44px] items-center gap-0.5 text-[14px] font-semibold text-brand">
            {linkLabel} <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
        {action}
      </div>
      {children}
    </section>
  );
}
