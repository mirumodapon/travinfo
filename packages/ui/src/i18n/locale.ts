import { en } from './en.js';
import { zhHant, type Messages } from './zh-hant.js';

export type Locale = 'zh-Hant' | 'en';
export type LocaleChoice = 'system' | Locale;

export const LOCALE_STORAGE_KEY = 'travel:lang';

export const MESSAGES: Record<Locale, Messages> = { 'zh-Hant': zhHant, en };

export function matchLocale(tag: string): Locale | undefined {
  const lower = tag.toLowerCase();
  if (lower.startsWith('zh')) return 'zh-Hant';
  if (lower.startsWith('en')) return 'en';
  return undefined;
}

export function resolveLocale(choice: LocaleChoice, preferred: readonly string[], fallback: Locale): Locale {
  if (choice !== 'system') return choice;
  for (const tag of preferred) {
    const locale = matchLocale(tag);
    if (locale) return locale;
  }
  return fallback;
}

export function defaultLocale(lang: string): Locale {
  return matchLocale(lang) ?? 'en';
}

export function readLocaleChoice(): LocaleChoice {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    return stored === 'zh-Hant' || stored === 'en' ? stored : 'system';
  } catch {
    return 'system';
  }
}

export function saveLocaleChoice(choice: LocaleChoice): void {
  try {
    if (choice === 'system') localStorage.removeItem(LOCALE_STORAGE_KEY);
    else localStorage.setItem(LOCALE_STORAGE_KEY, choice);
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
}
