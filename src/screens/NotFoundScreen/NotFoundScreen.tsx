import { Link } from 'react-router-dom';
import { TopBar } from '@/components/TopBar';

/** S12 — 404: a closed door with a "Do Not Disturb" hanger. */
export default function NotFoundScreen() {
  return (
    <>
      <TopBar title="Not found" />
      <div className="flex flex-col items-center px-6 pb-10 pt-6 text-center">
        <svg viewBox="0 0 200 260" className="h-64 w-auto" role="img" aria-label="A closed hotel door with a Do Not Disturb sign">
          <rect x="30" y="10" width="140" height="240" rx="6" fill="#ECEAFF" />
          <rect x="42" y="22" width="116" height="228" rx="4" fill="#5B4BFF" />
          <rect x="56" y="38" width="88" height="80" rx="4" fill="#3A2DD6" />
          <rect x="56" y="134" width="88" height="96" rx="4" fill="#3A2DD6" />
          <text x="100" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff" fontFamily="Inter, sans-serif">404</text>
          <circle cx="140" cy="140" r="6" fill="#F5C451" />
          <rect x="132" y="146" width="16" height="6" rx="3" fill="#F5C451" />
          <g transform="rotate(-6 140 150)">
            <circle cx="140" cy="160" r="9" fill="none" stroke="#14122B" strokeWidth="3" />
            <rect x="112" y="168" width="56" height="74" rx="8" fill="#E0435A" />
            <text x="140" y="194" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff" fontFamily="Inter, sans-serif">DO NOT</text>
            <text x="140" y="210" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff" fontFamily="Inter, sans-serif">DISTURB</text>
            <text x="140" y="228" textAnchor="middle" fontSize="14" fill="#fff">zzz</text>
          </g>
        </svg>
        <h1 className="mt-6 font-display text-h1">This room doesn’t exist (yet).</h1>
        <p className="mt-2 text-ink-2">The link may be old, or nobody has rated it.</p>
        <Link to="/" className="mt-6 inline-flex h-12 items-center rounded-btn bg-brand bg-brand-grad shadow-raised transition active:translate-y-px active:shadow-pressed px-6 font-semibold text-white">Back to Explore</Link>
      </div>
    </>
  );
}
