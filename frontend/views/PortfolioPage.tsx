"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Briefcase, Workflow } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useTranslation } from "@/context/LanguageContext";
import { portfolioAPI, automationsAPI, type PortfolioItem, type AutomationItem } from "@/lib/api";

export function PortfolioPage() {
  const { lang } = useTranslation();
  const es = lang === "es";

  const [projects, setProjects] = useState<PortfolioItem[]>([]);
  const [automations, setAutomations] = useState<AutomationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([portfolioAPI.getAll(), automationsAPI.getAll()])
      .then(([p, a]) => {
        if (!alive) return;
        if (p.status === "fulfilled") setProjects(p.value.items);
        if (a.status === "fulfilled") setAutomations(a.value.items);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(90%_90%_at_80%_0%,#0b2036_0%,#060b16_60%,#03060d_100%)]" />
        <div className="relative mx-auto max-w-5xl px-6 py-16 text-center sm:px-10 sm:py-20">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.34em] text-[#2ED3FF]">{es ? "Nuestro trabajo" : "Our work"}</p>
          <h1 className="mb-3 text-4xl font-extrabold sm:text-5xl">
            <span className="bg-gradient-to-b from-[#F7FFFF] via-[#2ED3FF] to-[#2563EB] bg-clip-text text-transparent">{es ? "Portafolio" : "Portfolio"}</span>
          </h1>
          <p className="mx-auto max-w-xl text-white/60">
            {es ? "Proyectos que hemos construido y automatizaciones que trabajan por nuestros clientes." : "Projects we've built and automations working for our clients."}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6 py-14 sm:px-10">
        {/* Projects */}
        <SectionHeader icon={Briefcase} title={es ? "Proyectos" : "Projects"} />
        {loading ? (
          <SkeletonGrid />
        ) : projects.length === 0 ? (
          <Empty text={es ? "Aún no hay proyectos publicados." : "No projects published yet."} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p, i) => (
              <Reveal key={p.id} delay={i * 40}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors hover:border-[#2ED3FF]/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imageUrl} alt={p.title} className="aspect-[16/10] w-full object-cover" loading="lazy" />
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="mb-1.5 text-lg font-bold">{p.title}</h3>
                    <p className="mb-4 flex-1 text-sm leading-relaxed text-white/55">{p.description}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#2ED3FF] transition-all hover:gap-2.5">
                        {es ? "Ver proyecto" : "View project"} <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        {/* Automations */}
        <div className="mt-16">
          <SectionHeader icon={Workflow} title={es ? "Automatizaciones" : "Automations"} />
          {loading ? (
            <SkeletonGrid />
          ) : automations.length === 0 ? (
            <Empty text={es ? "Aún no hay automatizaciones publicadas." : "No automations published yet."} />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {automations.map((a, i) => (
                <Reveal key={a.id} delay={i * 40}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors hover:border-[#2ED3FF]/40">
                    {a.mediaType === "video" ? (
                      <video src={a.mediaUrl} controls playsInline className="aspect-video w-full bg-black object-cover" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.mediaUrl} alt={a.title} className="aspect-video w-full object-cover" loading="lazy" />
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="mb-1.5 text-lg font-bold">{a.title}</h3>
                      <p className="text-sm leading-relaxed text-white/55">{a.description}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function SectionHeader({ icon: Icon, title }: { icon: typeof Briefcase; title: string }) {
  return (
    <div className="mb-6 flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2ED3FF]/15 text-[#2ED3FF]">
        <Icon className="h-5 w-5" />
      </span>
      <h2 className="text-2xl font-extrabold">{title}</h2>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]">
          <div className="aspect-[16/10] w-full rounded-t-2xl bg-white/5" />
          <div className="space-y-2 p-5">
            <div className="h-4 w-2/3 rounded bg-white/10" />
            <div className="h-3 w-full rounded bg-white/5" />
            <div className="h-3 w-4/5 rounded bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-8 text-center text-sm text-white/40">{text}</p>;
}

export default PortfolioPage;
