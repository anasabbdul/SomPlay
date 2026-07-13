import { useCallback } from 'react';

import { t, type I18nKey } from '@/constants/i18n';
import { useApp } from '@/context/AppContext';

export function useI18n() {
  const { settings } = useApp();
  const translate = useCallback((key: I18nKey) => t(settings.language, key), [settings.language]);
  return { lang: settings.language, t: translate };
}
