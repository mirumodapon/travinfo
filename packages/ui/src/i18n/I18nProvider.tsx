import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { MESSAGES, readLocaleChoice, resolveLocale, saveLocaleChoice, type Locale, type LocaleChoice } from './locale.js';
import type { Messages } from './zh-hant.js';

interface I18n {
  readonly locale: Locale;
  readonly choice: LocaleChoice;
  readonly t: Messages;
  choose(choice: LocaleChoice): void;
}

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ fallback, children }: { fallback: Locale; children: ReactNode }) {
  const [choice, setChoice] = useState<LocaleChoice>('system');
  const [locale, setLocale] = useState<Locale>(fallback);

  useEffect(() => {
    const update = (next: LocaleChoice) => setLocale(resolveLocale(next, navigator.languages, fallback));
    const stored = readLocaleChoice();
    setChoice(stored);
    update(stored);
    const onLanguageChange = () => update(readLocaleChoice());
    window.addEventListener('languagechange', onLanguageChange);
    return () => window.removeEventListener('languagechange', onLanguageChange);
  }, [fallback]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const choose = useCallback(
    (next: LocaleChoice) => {
      saveLocaleChoice(next);
      setChoice(next);
      setLocale(resolveLocale(next, navigator.languages, fallback));
    },
    [fallback],
  );

  const value = useMemo(() => ({ locale, choice, t: MESSAGES[locale], choose }), [locale, choice, choose]);
  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  const i18n = useContext(I18nContext);
  if (!i18n) throw new Error('useI18n must be used inside I18nProvider');
  return i18n;
}

export function useT(): Messages {
  return useI18n().t;
}
