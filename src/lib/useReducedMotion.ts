import { useEffect, useState } from 'react';
import { useSettingsStore } from '@/store/settingsStore';

/** True when the OS asks for reduced motion OR the user enabled it in Settings. */
export function useReducedMotion(): boolean {
  const setting = useSettingsStore((s) => s.reduceMotion);
  const [os, setOs] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setOs(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return setting || os;
}
