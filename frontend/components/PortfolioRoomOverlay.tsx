"use client";

// Content shown "on" the giant 3D screen in the Portfolio room: up to 3 project
// cards (image + title + short text, clickable → link), laid out to sit inside
// the screen area. Plus a service-type filter, prev/next arrows and page dots.
// The robot watches this screen from behind.

import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { GalleryPiece } from "@/components/RobotScene";

type PfFilter = "all" | "project" | "automation";

export function PortfolioRoomOverlay({
  onBack,
  es,
  items,
  filter,
  onFilter,
  page,
  pageCount,
  onPrev,
  onNext,
}: {
  onBack: () => void;
  es: boolean;
  items: GalleryPiece[];
  filter: PfFilter;
  onFilter: (f: PfFilter) => void;
  page: number;
  pageCount: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const filters: { key: PfFilter; label: string }[] = [
    { key: "all", label: es ? "Todo" : "All" },
    { key: "project", label: "Web" },
    { key: "automation", label: es ? "IA" : "AI" },
  ];

  return (
    <>
      {/* Back */}
      <button onClick={onBack} className="absolute left-6 top-24 inline-flex items-center gap-2 text-sm font-medium text-white/50 transition-colors hover:text-[#2ED3FF] sm:left-10 lg:left-16">
        <ArrowLeft className="h-4 w-4" /> {es ? "Volver" : "Back"}
      </button>

      {/* Filtro por tipo de servicio (el contenedor no captura eventos para no tapar el Back) */}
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

      {/* Tarjetas (3), encajadas sobre el área de la pantalla */}
      <div className="pointer-events-none absolute left-1/2 top-[41%] w-[62vw] max-w-3xl -translate-x-1/2 -translate-y-1/2">
        <div className="grid grid-cols-3 gap-3">
          {items.map((it) => {
            const Tag = it.link ? "a" : "div";
            return (
              <Tag
                key={it.id}
                {...(it.link ? { href: it.link, target: "_blank", rel: "noopener noreferrer" } : {})}
                className={`pointer-events-auto group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.05] backdrop-blur-sm transition-all ${
                  it.link ? "cursor-pointer hover:-translate-y-0.5 hover:border-[#2ED3FF]/50" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.imageUrl} alt={it.title} className="aspect-[16/10] w-full object-cover" loading="lazy" />
                <div className="flex flex-1 flex-col p-3">
                  <h3 className="mb-1 line-clamp-1 text-sm font-bold leading-tight text-white">{it.title}</h3>
                  <p className="line-clamp-2 text-xs leading-snug text-white/55">{it.description}</p>
                  {it.link && (
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#2ED3FF] transition-all group-hover:gap-1.5">
                      {es ? "Ver" : "View"} <ArrowUpRight className="h-3 w-3" />
                    </span>
                  )}
                </div>
              </Tag>
            );
          })}
        </div>
      </div>

      {/* Flechas laterales */}
      {pageCount > 1 && (
        <>
          <button onClick={onPrev} aria-label={es ? "Anterior" : "Previous"} className="absolute left-6 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 backdrop-blur-sm transition-all hover:border-[#2ED3FF]/60 hover:text-[#2ED3FF] sm:left-10 lg:left-16">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button onClick={onNext} aria-label={es ? "Siguiente" : "Next"} className="absolute right-6 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 backdrop-blur-sm transition-all hover:border-[#2ED3FF]/60 hover:text-[#2ED3FF] sm:right-10 lg:right-16">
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
