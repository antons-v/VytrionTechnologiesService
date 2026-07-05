"use client";

// Left-column content for the in-scene Impact room. Ring + count-up numbers read
// from the DB (impactAPI). Rendered inside RobotHeroPreview's room overlay.

import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { impactAPI, type ImpactData } from "@/lib/api";

const SIZE = 210;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * RADIUS;
const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n || 0);

function useCountUp(target: number, run: boolean, dur = 1400) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, run, dur]);
  return v;
}

export function ImpactRoomOverlay({ onBack, es }: { onBack: () => void; es: boolean }) {
  const [d, setD] = useState<ImpactData>({ monthDonation: 0, monthGoal: 0, totalDonated: 0 } as ImpactData);
  const [run, setRun] = useState(false);

  useEffect(() => {
    let cancelled = false;
    impactAPI.get().then((r) => !cancelled && setD(r)).catch(() => {});
    const id = requestAnimationFrame(() => setRun(true));
    return () => { cancelled = true; cancelAnimationFrame(id); };
  }, []);

  const progress = Math.min(d.monthGoal > 0 ? d.monthDonation / d.monthGoal : 0, 1);
  const month = useCountUp(d.monthDonation, run);
  const total = useCountUp(d.totalDonated, run);
  const offset = CIRC * (1 - (run ? progress : 0));

  return (
    <div className="max-w-md">
      <button onClick={onBack} className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-white/50 transition-colors hover:text-[#2ED3FF]">
        <ArrowLeft className="h-4 w-4" /> {es ? "Volver" : "Back"}
      </button>
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.34em] text-[#2ED3FF]">{es ? "Nuestro impacto" : "Our impact"}</p>
      <h2 className="mb-6 text-4xl font-extrabold sm:text-5xl">{es ? "Impacto" : "Impact"}</h2>

      <div className="flex flex-wrap items-center gap-8">
        <div className="relative" style={{ width: SIZE, height: SIZE }}>
          <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="-rotate-90">
            <defs>
              <linearGradient id="impGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#2ED3FF" />
              </linearGradient>
            </defs>
            <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke="#1e293b" strokeWidth={STROKE} />
            <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke="url(#impGrad)" strokeWidth={STROKE} strokeLinecap="round" strokeDasharray={CIRC} strokeDashoffset={offset} style={{ transition: "stroke-dashoffset 1500ms cubic-bezier(0.22,1,0.36,1)", filter: "drop-shadow(0 0 8px rgba(46,211,255,0.35))" }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/40">{es ? "Este mes" : "This month"}</span>
            <span className="mt-1 text-3xl font-bold">{usd(month)}</span>
            <span className="mt-1 text-xs text-white/50">{es ? "de" : "of"} {usd(d.monthGoal)}</span>
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <p className="text-xs uppercase tracking-wide text-white/40">{es ? "Total donado" : "Total donated"}</p>
          <p className="text-3xl font-bold">{usd(total)}</p>
        </div>
      </div>

      <p className="mt-8 text-white/60" style={{ lineHeight: 1.65 }}>
        {es
          ? "Creemos que la tecnología también debe devolver. Por eso reservamos una parte de cada proyecto y la donamos cada mes a causas que impulsan el progreso — educación, acceso digital y medio ambiente."
          : "We believe technology should give back. So we set aside a share of every project and donate it monthly to causes that drive progress — education, digital access and the environment."}
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { es: "15% de cada proyecto", en: "15% of every project" },
          { es: "Causas verificadas", en: "Verified causes" },
          { es: "Transparencia total", en: "Full transparency" },
        ].map((h, i) => (
          <div key={i} className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm">
            <CheckCircle2 className="mb-1 h-4 w-4 text-[#2ED3FF]" />
            <span className="text-white/70">{es ? h.es : h.en}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ImpactRoomOverlay;
