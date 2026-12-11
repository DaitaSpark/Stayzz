import { AnimatePresence, motion } from 'framer-motion';
import { useToastStore, type ToastTone } from '@/store/toastStore';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/cn';

const toneClass: Record<ToastTone, string> = {
  neutral: 'bg-ink text-white',
  brand: 'bg-brand text-white',
  good: 'bg-good-ink text-white',
  bad: 'bg-bad text-ink',
  ugly: 'bg-ugly-ink text-white',
};

/** Renders the toast stack above the tab bar. Mount once in AppShell. */
export function ToastHost({ raised }: { raised: boolean }) {
  const toasts = useToastStore((s) => s.toasts);
  const reduce = useReducedMotion();
  return (
    <div
      aria-live="polite"
      role="status"
      className={cn(
        'pointer-events-none fixed inset-x-0 z-50 mx-auto flex max-w-app flex-col items-center gap-2 px-4',
        raised ? 'bottom-28' : 'bottom-6',
      )}
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2.5 text-caption shadow-float',
              toneClass[t.tone],
            )}
          >
            {t.icon}
            <span>{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
