"use client";

import Link from "next/link";
import { ArrowRight, Globe, Bot } from "lucide-react";
import { useTranslation } from "@/context/LanguageContext";
import { SERVICES } from "@/lib/services";

const ICONS = { Globe, Bot } as const;

// Services index: brand hero + one card per service, each linking to its own
// landing page.
export function ServicesPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 px-4 py-20 text-white sm:py-28">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.34em] text-cyan-300/90">
            {t("services.kicker")}
          </p>
          <h1 className="mb-5 text-4xl font-bold sm:text-5xl">
            {t("services.title")}
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-cyan-100/80">
            {t("services.subtitle")}
          </p>
        </div>
      </section>

      {/* Cards */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-2">
          {SERVICES.map((service) => {
            const Icon = ICONS[service.icon];
            return (
              <div
                key={service.slug}
                className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20">
                  <Icon className="h-7 w-7" />
                </div>
                <h2 className="mb-2 text-2xl font-bold text-slate-900">
                  {t(service.titleKey)}
                </h2>
                <p className="mb-6 flex-1 text-slate-600">
                  {t(service.taglineKey)}
                </p>
                <Link
                  href={service.href}
                  className="inline-flex items-center gap-2 self-start rounded-xl bg-slate-900 px-5 py-2.5 font-semibold text-white transition-all group-hover:gap-3 hover:bg-slate-800"
                >
                  {t("services.learnMore")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default ServicesPage;
