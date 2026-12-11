import { useMemo, useState } from 'react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { HotelWithStats } from '@/data/types';
import { BottomSheet } from '@/components/BottomSheet';
import { HotelCard } from '@/components/HotelCard';
import { bandMeta } from '@/components/verdict';
import { scoreBand } from '@/data/scoring';

const PIN_COLORS = { good: '#0A7A50', bad: '#E39B12', ugly: '#C42D45', none: '#6E6A8A' } as const;

function pinIcon(h: HotelWithStats) {
  const band = scoreBand(h.score);
  const bg = PIN_COLORS[band];
  const fg = band === 'bad' ? '#14122B' : '#fff';
  const label = h.score === null ? '–' : String(Math.round(h.score));
  return L.divIcon({
    className: 'stayzz-pin',
    html: `<span style="display:grid;place-items:center;width:40px;height:40px;border-radius:9999px 9999px 9999px 2px;transform:rotate(-45deg);background:${bg};border:3px solid #fff;box-shadow:0 4px 12px rgba(20,18,43,.3)"><span style="transform:rotate(45deg);color:${fg};font:700 13px Inter,sans-serif">${label}</span></span>`,
    iconSize: [40, 40],
    iconAnchor: [4, 40],
  });
}

/** City map: OSM tiles, hotel pins colored by score (with the score number), tap → HotelCard sheet. */
export default function CityMap({ cityId, hotels }: { cityId: string; hotels: HotelWithStats[] }) {
  const [selected, setSelected] = useState<HotelWithStats | null>(null);
  const bounds = useMemo(() => (hotels.length ? L.latLngBounds(hotels.map((h) => [h.lat, h.lng] as [number, number])).pad(0.25) : undefined), [hotels]);
  if (!bounds) return <div className="h-[60vh] animate-pulse bg-line" role="status" aria-label="Loading map" />;
  return (
    <div className="relative isolate">
      <MapContainer key={cityId} bounds={bounds} scrollWheelZoom={false} className="z-0 h-[52dvh] min-h-[340px] w-full" attributionControl>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {hotels.map((h) => (
          <Marker
            key={h.id}
            position={[h.lat, h.lng]}
            icon={pinIcon(h)}
            title={`${h.name}, ${h.score === null ? 'no score yet' : `score ${Math.round(h.score)}, ${bandMeta(scoreBand(h.score)).label}`}`}
            alt={h.name}
            keyboard
            eventHandlers={{ click: () => setSelected(h) }}
          />
        ))}
      </MapContainer>
      <ul className="absolute right-3 top-3 z-[500] flex gap-2 rounded-full bg-surface/95 px-3 py-1.5 text-[12px] font-semibold shadow-card" aria-label="Pin colors">
        {(['good', 'bad', 'ugly'] as const).map((b) => {
          const m = bandMeta(b);
          return <li key={b} className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full" style={{ background: PIN_COLORS[b] }} aria-hidden /><m.icon className="h-3.5 w-3.5" aria-hidden />{m.label}</li>;
        })}
      </ul>
      <BottomSheet open={!!selected} onClose={() => setSelected(null)} title={selected?.name}>
        {selected && <HotelCard hotel={selected} />}
      </BottomSheet>
    </div>
  );
}
