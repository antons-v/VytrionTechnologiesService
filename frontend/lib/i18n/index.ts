import en from './en';
import es from './es';

// Supported languages. English is the canonical source; add new locales here
// and create a matching dictionary file typed as `Dictionary`.
export type Lang = 'en' | 'es';

// The dictionary shape is defined by the English file. Every other locale must
// match it exactly (enforced by the `Dictionary` annotation in es.ts).
export type Dictionary = typeof en;

export const dictionaries: Record<Lang, Dictionary> = { en, es };

export const LANGUAGES: { code: Lang; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
];
