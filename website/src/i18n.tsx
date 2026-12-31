import { createContext, useContext, type ReactNode } from 'react';
import type { Lang, Localized, Translations } from './types';
import { usePrefs } from './store';

interface I18nCtx {
  lang: Lang;
  t: (key: string) => string;
  loc: (v: Localized | string | undefined) => string;
  dir: 'ltr' | 'rtl';
}

const Ctx = createContext<I18nCtx>({ lang: 'de', t: (k) => k, loc: (v) => (typeof v === 'string' ? v : v?.de ?? ''), dir: 'ltr' });

export function I18nProvider({ translations, children }: { translations: Translations; children: ReactNode }) {
  const { lang } = usePrefs();
  const t = (key: string) => translations[lang]?.[key] ?? translations.de?.[key] ?? key;
  const loc = (v: Localized | string | undefined) => {
    if (!v) return '';
    if (typeof v === 'string') return v;
    return v[lang] ?? v.de ?? v.en ?? '';
  };
  return <Ctx.Provider value={{ lang, t, loc, dir: lang === 'ar' ? 'rtl' : 'ltr' }}>{children}</Ctx.Provider>;
}

export function useI18n(): I18nCtx { return useContext(Ctx); }
