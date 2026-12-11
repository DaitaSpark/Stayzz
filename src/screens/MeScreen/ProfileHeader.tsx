import { useState } from 'react';
import { Check, Pencil } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { LevelProgress } from '@/components/LevelProgress';
import { useUserStore } from '@/store/userStore';

/** Avatar, editable handle, level + progress. */
export function ProfileHeader() {
  const handle = useUserStore((s) => s.handle);
  const points = useUserStore((s) => s.points);
  const setHandle = useUserStore((s) => s.setHandle);
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(handle);
  const save = () => {
    const t = val.trim().slice(0, 20);
    if (t) setHandle(t);
    else setVal(handle);
    setEditing(false);
  };
  return (
    <div className="hero-windows rounded-b-[32px] px-4 pb-7 pt-8 text-white shadow-[0_20px_40px_-20px_rgba(30,26,77,0.7)]">
      <div className="flex items-center gap-4">
        <Avatar handle={handle} size={64} />
        <div className="min-w-0 flex-1">
          {editing ? (
            <form onSubmit={(e) => { e.preventDefault(); save(); }} className="flex items-center gap-2">
              <label htmlFor="handle" className="sr-only">Display name</label>
              <input id="handle" autoFocus maxLength={20} value={val} onChange={(e) => setVal(e.target.value)} className="h-11 min-w-0 flex-1 rounded-btn bg-white/15 px-3 font-display text-h2 text-white outline-none focus:ring-2 focus:ring-white" />
              <button type="submit" aria-label="Save name" className="grid h-11 w-11 place-items-center rounded-full bg-white text-night"><Check className="h-5 w-5" aria-hidden /></button>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <h1 className="truncate font-display text-h1">{handle}</h1>
              <button type="button" onClick={() => { setVal(handle); setEditing(true); }} aria-label="Edit display name" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10"><Pencil className="h-4 w-4" aria-hidden /></button>
            </div>
          )}
          <p className="text-[13px] text-white/80">Fictional demo profile · reports show stay month only</p>
        </div>
      </div>
      <div className="mt-5"><LevelProgress points={points} onDark /></div>
    </div>
  );
}
