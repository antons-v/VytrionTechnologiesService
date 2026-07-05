"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { dictionaries, type Lang, type Dictionary } from '@/lib/i18n';

interface LanguageContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /**
   * Translate a dot-path key, e.g. t('nav.home').
   * Falls back to English, then to the raw key if nothing is found.
   * Supports {placeholders} via the optional vars argument.
   */
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANG_STORAGE_KEY = 'site_lang';
const SUPPORTED: Lang[] = ['en', 'es'];

// Resolve the initial language: stored preference > browser language > English.
const detectLang = (): Lang => {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY) as Lang | null;
    if (stored && SUPPORTED.includes(stored)) return stored;
  } catch {
    /* ignore */
  }
  const nav = (navigator.language || '').toLowerCase();
  if (nav.startsWith('es')) return 'es';
  return 'en';
};

// Walk a dot-path ('a.b.c') into a nested dictionary object.
const resolvePath = (dict: Dictionary, key: string): string | undefined => {
  const parts = key.split('.');
  let node: unknown = dict;
  for (const part of parts) {
    if (node && typeof node === 'object' && part in (node as Record<string, unknown>)) {
      node = (node as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof node === 'string' ? node : undefined;
};

const interpolate = (str: string, vars?: Record<string, string | number>): string => {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (m, name) =>
    name in vars ? String(vars[name]) : m
  );
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  const [isInitialized, setIsInitialized] = useState(false);

  // Detect language on mount (client only, mirrors CartContext pattern).
  useEffect(() => {
    if (!isInitialized) {
      setLangState(detectLang());
      setIsInitialized(true);
    }
  }, [isInitialized]);

  // Keep <html lang> and the stored preference in sync.
  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang, isInitialized]);

  const setLang = (next: Lang) => {
    if (SUPPORTED.includes(next)) setLangState(next);
  };

  const t = (key: string, vars?: Record<string, string | number>): string => {
    const fromActive = resolvePath(dictionaries[lang], key);
    if (fromActive !== undefined) return interpolate(fromActive, vars);
    const fromEnglish = resolvePath(dictionaries.en, key);
    if (fromEnglish !== undefined) return interpolate(fromEnglish, vars);
    return key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    // SSR-safe default: English passthrough, mirrors useCart's fallback.
    return {
      lang: 'en' as Lang,
      setLang: () => {},
      t: (key: string, vars?: Record<string, string | number>) => {
        const fromEnglish = resolvePath(dictionaries.en, key);
        return fromEnglish !== undefined ? interpolate(fromEnglish, vars) : key;
      },
    };
  }
  return context;
}
