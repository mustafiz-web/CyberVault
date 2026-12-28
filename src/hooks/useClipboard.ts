import { useCallback, useRef } from 'react';

export function useClipboard(clearAfterSec: number) {
  const timerRef = useRef<number | null>(null);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      try {
        await navigator.clipboard.writeText(text);
        if (timerRef.current) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          navigator.clipboard.writeText('').catch(() => {});
        }, clearAfterSec * 1000);
        return true;
      } catch {
        return false;
      }
    },
    [clearAfterSec]
  );

  return { copy };
}
