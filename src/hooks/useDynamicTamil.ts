import { useEffect, useState } from 'react';
import { translateIfTamilMissing } from '@/lib/dynamicTranslate';

/**
 * useDynamicTamil
 * Returns a string translated to Tamil when language is 'ta'.
 * If a pre-translated Tamil value exists, it is preferred.
 * Falls back to the original text safely.
 */
export function useDynamicTamil(original: string, language: string, existingTamil?: string) {
  const [value, setValue] = useState<string>(original);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (language === 'ta') {
        const out = await translateIfTamilMissing(original, 'ta', existingTamil);
        if (mounted) setValue(out);
      } else {
        if (mounted) setValue(original);
      }
    })();
    return () => { mounted = false; };
  }, [language, original, existingTamil]);

  return value;
}
