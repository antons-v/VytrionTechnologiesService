"use client";

// Controls for the in-scene Portfolio room. The projects show as an inverted-U
// arch of thumbnails on the giant 3D screen (the robot watches from behind);
// this overlay is just: a service-type filter, the prev/next arrows and a page
// indicator.

import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";

type PfFilter = "all" | "project" | "automation";

export function PortfolioRoomOverlay({
  onBack,
  es,
  filter,
  onFilter,
  page,
  pageCount,
  onPrev,
  onNext,
}: {
  onBack: () => void;
  es: boolean;
  filter: PfFilter;
  onFilter: (f: PfFilter) => void;
  page: number;
  pageCount: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const filters: { key: PfFilter; label: string }[] = [
    { key: "all", label: es ? "Todo" : "All" },
    { key: "project", label: es ? "Web" : "Web" },
    { key: "automation", label: es ? "IA" : "AI" },
  ];

  return (
    <>
      {/* Back */}
      <button onClick={onBack} className="absolute left-6 top-24 inline-flex items-center gap-2 text-sm font-medium text-white/50 transition-colors hover:text-[#2ED3FF] sm:left-10 lg:left-16">
        <ArrowLeft className="h-4 w-4" /> {es ? "Volver" : "Back"}
      </button>

      {/* Filtro por tipo de servicio (arriba, centrado). El contenedor NO captura
          eventos (si no, tapa el botón Back que está a la misma altura); solo la píldora. */}
      <div className="pointer-events-none absolute inset-x-0 top-24 flex justify-center px-4">
        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] p-1 backdrop-blur-md">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => onFilter(f.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-all ${
                filter === f.key ? "bg-[#2ED3FF] text-slate-950" : "text-white/60 hover:text-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Flechas laterales */}
      {pageCount > 1 && (
        <>
          <button
            onClick={onPrev}
            aria-label={es ? "Anterior" : "Previous"}
            className="absolute left-6 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 backdrop-blur-sm transition-all hover:border-[#2ED3FF]/60 hover:text-[#2ED3FF] sm:left-10 lg:left-16"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={onNext}
            aria-label={es ? "Siguiente" : "Next"}
            className="absolute right-6 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 backdrop-blur-sm transition-all hover:border-[#2ED3FF]/60 hover:text-[#2ED3FF] sm:right-10 lg:right-16"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      {/* Indicador de página */}
      {pageCount > 1 && (
        <div className="absolute inset-x-0 bottom-10 flex items-center justify-center gap-2">
          {Array.from({ length: pageCount }).map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all ${i === page ? "w-6 bg-[#2ED3FF]" : "w-1.5 bg-white/25"}`} />
          ))}
        </div>
      )}
    </>
  );
}

export default PortfolioRoomOverlay;
