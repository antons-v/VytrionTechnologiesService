"use client";

// Dark, site-consistent layout shared by the Terms and Privacy pages (they have
// the same shape: an intro + a list of numbered sections, each with optional
// bullet points). Content is passed in already-translated (bilingual handled by
// the caller with `es`). Matches the slate-950 / #2ED3FF look of the rest of the
// site and renders below the sticky header.

import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/Reveal";

export type LegalSection = {
  icon: LucideIcon;
  title: string;
  body?: string;
  points?: string[];
};

export function LegalLayout({
  es,
  badge,
  title,
  updated,
  intro,
  sections,
  ctaTitle,
  ctaText,
}: {
  es: boolean;
  badge: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  ctaTitle: string;
  ctaText: string;
}) {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(90%_90%_at_80%_0%,#0b2036_0%,#060b16_60%,#03060d_100%)]" />
        <div className="relative mx-auto max-w-4xl px-6 py-16 text-center sm:px-10 sm:py-20">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.34em] text-[#2ED3FF]">{badge}</p>
          <h1 className="mb-3 text-4xl font-extrabold sm:text-5xl">
            <span className="bg-gradient-to-b from-[#F7FFFF] via-[#2ED3FF] to-[#2563EB] bg-clip-text text-transparent">{title}</span>
          </h1>
          <p className="text-sm text-white/45">{updated}</p>
        </div>
      </section>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-6 py-14 sm:px-10">
        <Reveal>
          <p className="mb-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 leading-relaxed text-white/70">{intro}</p>
        </Reveal>

        <div className="space-y-5">
          {sections.map((s, i) => (
            <Reveal key={i} delay={i * 30}>
              <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-white/20 sm:p-7">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-[#2ED3FF]/15 text-[#2ED3FF]">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <div className="flex-1">
                    <h2 className="mb-2 text-lg font-bold sm:text-xl">
                      {i + 1}. {s.title}
                    </h2>
                    {s.body && <p className="leading-relaxed text-white/60">{s.body}</p>}
                    {s.points && s.points.length > 0 && (
                      <ul className="mt-3 space-y-2">
                        {s.points.map((p, j) => (
                          <li key={j} className="flex items-start gap-2.5 text-sm text-white/60">
                            <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#2ED3FF]" />
                            <span className="leading-relaxed">{p}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      </div>

      {/* CTA */}
      <section className="border-t border-white/10">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center">
          <h2 className="mb-3 text-2xl font-extrabold sm:text-3xl">{ctaTitle}</h2>
          <p className="mb-7 text-white/60">{ctaText}</p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2ED3FF] to-[#2563EB] px-7 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-slate-950 transition-transform hover:scale-105"
          >
            {es ? "Hablemos" : "Let's talk"} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default LegalLayout;
