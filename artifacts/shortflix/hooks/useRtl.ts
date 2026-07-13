import { useEffect } from 'react';
import { I18nManager, Platform } from 'react-native';

import { useApp } from '@/context/AppContext';

/** Keep app reading direction in sync with language (Arabic = RTL). */
export function useRtlSync() {
  const { settings } = useApp();
  const isRtl = settings.language === 'ar';

  useEffect(() => {
    I18nManager.allowRTL(true);
    if (I18nManager.isRTL !== isRtl) {
      I18nManager.forceRTL(isRtl);
      // Native flip needs a reload; web picks up via direction style.
      if (Platform.OS !== 'web') {
        // Soft note — Expo Go may need a manual reload for full native RTL.
      }
    }

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
      document.documentElement.lang = settings.language;
    }
  }, [isRtl, settings.language]);

  return { isRtl, writingDirection: (isRtl ? 'rtl' : 'ltr') as 'rtl' | 'ltr' };
}

export function useIsRtl() {
  const { settings } = useApp();
  return settings.language === 'ar';
}
