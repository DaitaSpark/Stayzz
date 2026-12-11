import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, CalendarDays, ChevronRight } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { GradientArt } from '@/components/GradientArt';
import { listAllHotelsNow, getHotelNow } from '@/data/repo';
import { addDays, daysBetween, formatShortDate, startOfToday, toDateInput } from '@/lib/dates';
import { useToast } from '@/components/useToast';

/** "Upcoming stay" card, or a CTA to add one (bottom sheet: hotel + dates). */
export function UpcomingStayCard() {
  const stay = useUserStore((s) => s.upcomingStay);
  const [open, setOpen] = useState(false);
  const hotel = stay ? getHotelNow(stay.hotelId) : undefined;
  if (stay && hotel) {
    const days = Math.max(0, Math.ceil(daysBetween(startOfToday(), stay.checkIn)));
    return (
      <div className="mx-4 mt-4 overflow-hidden rounded-card bg-surface shadow-card">
        <GradientArt colors={hotel.gradient} className="px-4 py-3 text-white">
          <p className="text-micro-up opacity-90">Upcoming stay · {days === 0 ? 'today' : `in ${days} day${days === 1 ? '' : 's'}`}</p>
          <p className="font-display text-h2">{hotel.name}</p>
          <p className="flex items-center gap-1 text-[13px] opacity-90">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden />
            {formatShortDate(stay.checkIn)} – {formatShortDate(stay.checkOut)}
          </p>
        </GradientArt>
        <div className="flex items-center justify-between gap-2 p-3">
          <p className="text-[13px] text-ink-2">Know which room to ask for.</p>
          <Link to={`/hotel/${hotel.id}`} className="inline-flex min-h-[40px] items-center gap-1 rounded-btn bg-brand bg-brand-grad shadow-raised transition active:translate-y-px active:shadow-pressed px-3 text-[14px] font-semibold text-white">
            Best rooms <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <div className="grid grid-cols-2 border-t border-line text-[13px] font-semibold text-brand">
          <button type="button" className="min-h-[40px] py-2" onClick={() => setOpen(true)}>
            Change stay
          </button>
          <Link to={`/report?hotelId=${hotel.id}&stay=1`} className="flex min-h-[40px] items-center justify-center border-l border-line py-2">
            Report this stay
          </Link>
        </div>
        <StaySheet open={open} onClose={() => setOpen(false)} />
      </div>
    );
  }
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="mx-4 mt-4 flex w-[calc(100%-2rem)] items-center gap-3 rounded-card border-2 border-dashed border-brand/30 bg-brand-soft/60 p-4 text-left">
        <CalendarPlus className="h-8 w-8 shrink-0 text-brand" aria-hidden />
        <span>
          <span className="block font-semibold text-ink">Add your next stay</span>
          <span className="block text-[13px] text-ink-2">Get room tips before you check in.</span>
        </span>
      </button>
      <StaySheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function StaySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const stay = useUserStore((s) => s.upcomingStay);
  const setStay = useUserStore((s) => s.setUpcomingStay);
  const toast = useToast();
  const hotels = listAllHotelsNow();
  const [hotelId, setHotelId] = useState(stay?.hotelId ?? hotels[0].id);
  const [checkIn, setCheckIn] = useState(toDateInput(stay ? new Date(stay.checkIn) : addDays(startOfToday(), 7)));
  const [nights, setNights] = useState(stay ? Math.max(1, Math.round(daysBetween(stay.checkIn, stay.checkOut))) : 3);
  const save = () => {
    const ci = new Date(`${checkIn}T00:00:00`);
    setStay({ hotelId, checkIn: ci.toISOString(), checkOut: addDays(ci, nights).toISOString() });
    toast.show('Stay saved — here are your room tips', { tone: 'brand' });
    onClose();
  };
  const field = 'mt-1 h-12 w-full rounded-btn border border-line bg-surface px-3 text-body outline-none focus:border-brand focus:ring-2 focus:ring-brand/25';
  return (
    <BottomSheet open={open} onClose={onClose} title="Your next stay">
      <div className="space-y-4 pb-2">
        <label className="block text-[13px] font-semibold text-ink-2">
          Hotel
          <select className={field} value={hotelId} onChange={(e) => setHotelId(e.target.value)}>
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-[13px] font-semibold text-ink-2">
            Check-in
            <input type="date" className={field} value={checkIn} min={toDateInput(startOfToday())} onChange={(e) => setCheckIn(e.target.value)} />
          </label>
          <label className="block text-[13px] font-semibold text-ink-2">
            Nights
            <input type="number" inputMode="numeric" min={1} max={30} className={field} value={nights} onChange={(e) => setNights(Math.max(1, Math.min(30, Number(e.target.value) || 1)))} />
          </label>
        </div>
        <p className="text-[12px] text-ink-2">Only you see this. We never show anyone’s stay dates.</p>
        <div className="flex gap-2">
          {stay && (
            <Button variant="secondary" onClick={() => { setStay(undefined); onClose(); }}>
              Remove
            </Button>
          )}
          <Button block onClick={save}>
            Save stay
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}
