"use client";

// Text panel for the in-scene Portfolio room. The images live as framed pieces
// on the 3D gallery wall; this panel carries the readable titles/descriptions.

import { ArrowLeft, ArrowUpRight, Briefcase, Workflow, type LucideIcon } from "lucide-react";
import type { PortfolioItem, AutomationItem } from "@/lib/api";

export function PortfolioRoomOverlay({
  onBack,
  es,
  projects,
  automations,
}: {
  onBack: () => void;
  es: boolean;
  projects: PortfolioItem[];
  automations: AutomationItem[];
}) {
  const empty = projects.length === 0 && automations.length === 0;
  return (
    <div className="ml-auto max-w-md">
      <button onClick={onBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-white/50 transition-colors hover:text-[#2ED3FF]">
        <ArrowLeft className="h-4 w-4" /> {es ? "Volver" : "Back"}
      </button>
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.34em] text-[#2ED3FF]">{es ? "Nuestro trabajo" : "Our work"}</p>
      <h2 className="mb-6 text-4xl font-extrabold sm:text-5xl">{es ? "Portafolio" : "Portfolio"}</h2>

      <div className="max-h-[54vh] space-y-6 overflow-y-auto pr-1">
        {empty && <p className="text-sm text-white/40">{es ? "Cargando…" : "Loading…"}</p>}

        {projects.length > 0 && (
          <Group icon={Briefcase} title={es ? "Proyectos" : "Projects"}>
            {projects.map((p) => (
              <Item key={p.id} title={p.title} desc={p.description} link={p.link} es={es} />
            ))}
          </Group>
        )}

        {automations.length > 0 && (
          <Group icon={Workflow} title={es ? "Automatizaciones" : "Automations"}>
            {automations.map((a) => (
              <Item key={a.id} title={a.title} desc={a.description} es={es} />
            ))}
          </Group>
        )}
      </div>
    </div>
  );
}

function Group({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2.5 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2ED3FF]/15 text-[#2ED3FF]">
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/70">{title}</h3>
      </div>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

function Item({ title, desc, link, es }: { title: string; desc: string; link?: string | null; es: boolean }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm transition-colors hover:border-[#2ED3FF]/40">
      <h4 className="mb-1 text-base font-bold">{title}</h4>
      <p className="text-sm leading-relaxed text-white/55">{desc}</p>
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2ED3FF] transition-all hover:gap-2.5">
          {es ? "Ver proyecto" : "View project"} <ArrowUpRight className="h-4 w-4" />
        </a>
      )}
    </div>
  );
}

export default PortfolioRoomOverlay;
