"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

// GDPR cookie consent. "Necessary" cookies are always allowed (auth, cart,
// language, currency, CSRF) — they're required for the site to work and don't
// need consent. Analytics & marketing are opt-in and gate any tracking scripts.
export interface Consent {
  analytics: boolean;
  marketing: boolean;
}

interface StoredConsent extends Consent {
  version: number;
  ts: number;
}

interface ConsentContextType {
  consent: Consent;
  /** True once the visitor has explicitly accepted/rejected/saved a choice. */
  hasChoice: boolean;
  acceptAll: () => void;
  rejectAll: () => void;
  save: (c: Consent) => void;
  /** Re-open the preferences modal (e.g. from the footer link). */
  openSettings: () => void;
  closeSettings: () => void;
  settingsOpen: boolean;
}

const CONSENT_KEY = "cookie_consent_v1";
const CONSENT_VERSION = 1;

const DEFAULT_CONSENT: Consent = { analytics: false, marketing: false };

const ConsentContext = createContext<ConsentContextType | undefined>(undefined);

function persist(c: Consent) {
  const payload: StoredConsent = { ...c, version: CONSENT_VERSION, ts: Date.now() };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
    // Mirror to a cookie so it can be read server-side / by edge if ever needed.
    const oneYear = 60 * 60 * 24 * 365;
    document.cookie = `cookie_consent=${encodeURIComponent(JSON.stringify(c))}; path=/; max-age=${oneYear}; SameSite=Lax`;
  } catch {
    /* ignore storage errors */
  }
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<Consent>(DEFAULT_CONSENT);
  const [hasChoice, setHasChoice] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Load any previous choice (and ignore stale versions so we re-ask on changes).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CONSENT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredConsent;
        if (parsed && parsed.version === CONSENT_VERSION) {
          setConsent({ analytics: !!parsed.analytics, marketing: !!parsed.marketing });
          setHasChoice(true);
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  const commit = useCallback((c: Consent) => {
    setConsent(c);
    setHasChoice(true);
    setSettingsOpen(false);
    persist(c);
    // Let listeners (e.g. analytics loaders) react immediately.
    try { window.dispatchEvent(new CustomEvent("consentchange", { detail: c })); } catch { /* ignore */ }
  }, []);

  const acceptAll = useCallback(() => commit({ analytics: true, marketing: true }), [commit]);
  const rejectAll = useCallback(() => commit({ analytics: false, marketing: false }), [commit]);
  const save = useCallback((c: Consent) => commit(c), [commit]);

  return (
    <ConsentContext.Provider
      value={{
        consent,
        hasChoice,
        acceptAll,
        rejectAll,
        save,
        openSettings: () => setSettingsOpen(true),
        closeSettings: () => setSettingsOpen(false),
        settingsOpen,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

const SSR_FALLBACK: ConsentContextType = {
  consent: DEFAULT_CONSENT,
  hasChoice: true, // don't flash the banner during SSR
  acceptAll: () => {},
  rejectAll: () => {},
  save: () => {},
  openSettings: () => {},
  closeSettings: () => {},
  settingsOpen: false,
};

export function useConsent() {
  const ctx = useContext(ConsentContext);
  return ctx ?? SSR_FALLBACK;
}
