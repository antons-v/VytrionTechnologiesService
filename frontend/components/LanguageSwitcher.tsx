"use client";

import { useState, useRef, useEffect } from "react";
import { Globe, Check, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "@/context/LanguageContext";
import { LANGUAGES } from "@/lib/i18n";

/**
 * Compact language selector. Styled to sit inside the dark Header, but kept
 * self-contained so it can be dropped into the mobile menu or Footer too.
 */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={t("common.changeLanguage")}
        className="flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors bg-white/5 px-2.5 py-2 rounded-xl border border-white/10 hover:border-cyan-400/50 hover:bg-white/10"
      >
        <Globe className="w-4 h-4" />
        <span className="text-sm font-medium uppercase">{current.code}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute top-full right-0 mt-2 min-w-[160px] bg-slate-900/95 backdrop-blur-xl rounded-xl shadow-2xl shadow-black/40 py-1.5 border border-white/10 ring-1 ring-white/5 z-50"
          >
            {LANGUAGES.map((l) => {
              const active = l.code === lang;
              return (
                <button
                  key={l.code}
                  onClick={() => {
                    setLang(l.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-sm transition-colors ${
                    active
                      ? "text-cyan-200 bg-cyan-500/10"
                      : "text-slate-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="text-base leading-none">{l.flag}</span>
                  <span className="flex-1 text-left">{l.label}</span>
                  {active && <Check className="w-4 h-4 text-cyan-300" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
