"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Cookie, X, Check } from "lucide-react";
import { useConsent } from "@/context/ConsentContext";
import { useTranslation } from "@/context/LanguageContext";

export function CookieConsent() {
  const { hasChoice, settingsOpen, acceptAll, rejectAll, save, openSettings, closeSettings, consent } = useConsent();
  const { t } = useTranslation();

  // Local toggles for the preferences modal.
  const [analytics, setAnalytics] = useState(consent.analytics);
  const [marketing, setMarketing] = useState(consent.marketing);
  // Avoid a first-paint flash for returning visitors: render nothing until the
  // provider has had a chance to load the saved choice.
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    setAnalytics(consent.analytics);
    setMarketing(consent.marketing);
  }, [consent, settingsOpen]);

  const showBanner = mounted && !hasChoice && !settingsOpen;

  return (
    <>
      {/* First-visit banner */}
      <AnimatePresence>
        {showBanner && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed inset-x-0 bottom-0 z-[100] p-3 sm:p-4"
          >
            <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xl">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                    <Cookie className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">{t("cookies.title")}</h2>
                    <p className="mt-0.5 text-xs text-slate-500 max-w-2xl">{t("cookies.body")}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 sm:flex-nowrap sm:shrink-0">
                  <button
                    onClick={rejectAll}
                    className="flex-1 sm:flex-none rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    {t("cookies.rejectAll")}
                  </button>
                  <button
                    onClick={openSettings}
                    className="flex-1 sm:flex-none rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    {t("cookies.customize")}
                  </button>
                  <button
                    onClick={acceptAll}
                    className="flex-1 sm:flex-none rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    {t("cookies.acceptAll")}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preferences modal */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[101] flex items-center justify-center bg-black/50 p-4"
            onClick={closeSettings}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-white p-5 sm:p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                  <Cookie className="h-5 w-5 text-blue-600" /> {t("cookies.prefsTitle")}
                </h2>
                <button onClick={closeSettings} className="text-slate-400 hover:text-slate-700" aria-label={t("cookies.close")}>
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3">
                {/* Necessary — always on */}
                <div className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-900">{t("cookies.necessary")}</span>
                    <span className="text-xs font-medium text-emerald-600">{t("cookies.alwaysOn")}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{t("cookies.necessaryDesc")}</p>
                </div>

                {/* Analytics */}
                <ToggleRow
                  label={t("cookies.analytics")}
                  desc={t("cookies.analyticsDesc")}
                  checked={analytics}
                  onChange={setAnalytics}
                />

                {/* Marketing */}
                <ToggleRow
                  label={t("cookies.marketing")}
                  desc={t("cookies.marketingDesc")}
                  checked={marketing}
                  onChange={setMarketing}
                />
              </div>

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  onClick={rejectAll}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  {t("cookies.rejectAll")}
                </button>
                <button
                  onClick={() => save({ analytics, marketing })}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Check className="h-4 w-4" /> {t("cookies.savePrefs")}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function ToggleRow({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="rounded-xl border border-slate-200 p-3.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-900">{label}</span>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${checked ? "bg-blue-600" : "bg-slate-300"}`}
        >
          <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
        </button>
      </div>
      <p className="mt-1 text-xs text-slate-500">{desc}</p>
    </div>
  );
}
