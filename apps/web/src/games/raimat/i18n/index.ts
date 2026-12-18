import type { I18nBundle } from '@wkg/i18n';
import { FALLBACK_LOCALE, type Locale } from '@/app/i18n/locale';
import { ca } from './ca';
import { en } from './en';
import { es } from './es';
import type { RaimatCopy } from './types';

/** Diccionarios del juego Raimat Natura, aislados de los de cualquier otro juego. */
export const raimatBundle: I18nBundle<Locale, RaimatCopy> = {
  namespace: 'raimat',
  fallbackLocale: FALLBACK_LOCALE,
  dictionaries: { ca, es, en },
};

export type { RaimatChallenge, RaimatCopy } from './types';
