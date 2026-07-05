"use client";

// Carousel controls for the in-scene Portfolio room. The active piece's image
// shows on the giant 3D screen (the robot watches it from behind); this overlay
// carries the title/description and the prev/next arrows + dots underneath.

import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { GalleryPiece } from "@/components/RobotScene";

export function PortfolioRoomOverlay({
  onBack,
  es,
  pieces,
  index,
  onPrev,
  onNext,
}: {
  onBack: () => void;
  es: boolean;
  pieces: GalleryPiece[];
  index: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const n = pieces.length;
  const i = n ? ((index % n) + n) % n : 0;
  const cur = n ? pieces[i] : null;

  return (
    <>
      {/* Back (top-left) */}
      <button onClick={onBack} className="absolute left-6 top-24 inline-flex items-center gap-2 text-sm font-medium text-white/50 transition-colors hover:text-[#2ED3FF] sm:left-10 lg:left-16">
        <ArrowLeft className="h-4 w-4" /> {es ? "Volver" : "Back"}
      </button>

      {/* Degradado oscuro inferior para que el texto se lea sobre el robot/pantalla */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent" />

      {/* Carousel controls + caption, anchored under the giant screen */}
      <div className="relative mt-auto mb-[5vh] w-full">
        <div className="mx-auto flex max-w-4xl items-center justify-center gap-4 sm:gap-8">
          <button
            onClick={onPrev}
            aria-label={es ? "Anterior" : "Previous"}
            className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 backdrop-blur-sm transition-all hover:border-[#2ED3FF]/60 hover:text-[#2ED3FF]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1 text-center">
            {cur ? (
              <>
                <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.32em] text-[#2ED3FF]">
                  {cur.kind === "automation" ? (es ? "Automatización" : "Automation") : es ? "Proyecto" : "Project"} · {i + 1}/{n}
                </p>
                <h2 className="mb-2 text-2xl font-extrabold sm:text-3xl">{cur.title}</h2>
                <p className="mx-auto max-w-xl text-sm leading-relaxed text-white/60">{cur.description}</p>
                {cur.link && (
                  <a href={cur.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2ED3FF] transition-all hover:gap-2.5">
                    {es ? "Ver proyecto" : "View project"} <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </>
            ) : (
              <p className="text-sm text-white/40">{es ? "Cargando…" : "Loading…"}</p>
            )}
          </div>

          <button
            onClick={onNext}
            aria-label={es ? "Siguiente" : "Next"}
            className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 backdrop-blur-sm transition-all hover:border-[#2ED3FF]/60 hover:text-[#2ED3FF]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {n > 1 && (
          <div className="mt-5 flex items-center justify-center gap-2">
            {pieces.map((p, di) => (
              <span key={p.id} className={`h-1.5 rounded-full transition-all ${di === i ? "w-6 bg-[#2ED3FF]" : "w-1.5 bg-white/25"}`} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default PortfolioRoomOverlay;
