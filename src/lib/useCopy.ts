import { useToast } from '@/components/useToast';

/** Clipboard + toast. Falls back to a hidden textarea when the API is unavailable. */
export function useCopy() {
  const toast = useToast();
  return async (text: string, message = 'Copied') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast.show(message, { tone: 'brand' });
  };
}

/** Native share sheet when available, else copy the link. */
export function useShare() {
  const copy = useCopy();
  return async (title: string, url = window.location.href) => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* user cancelled — fall through to copy */
      }
    }
    await copy(url, 'Link copied');
  };
}
