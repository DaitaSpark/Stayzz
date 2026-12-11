import { useToastStore } from '@/store/toastStore';

/** Access the toast system: `const toast = useToast(); toast.show('Copied')`. */
export function useToast() {
  const show = useToastStore((s) => s.show);
  return { show };
}
