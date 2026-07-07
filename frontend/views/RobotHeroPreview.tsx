"use client";

// Services-led home as a single continuous 3D shot. A short scroll TOUR (hero →
// services → impact info) pans the camera through the room. Buttons send the
// robot travelling — as a guide — to a dedicated ROOM (services / impact /
// contact), all inside one Canvas, no cuts. /services/*, /impact and /contact
// deep-link straight into their room.

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowLeft, Globe, Bot, Mail, Gauge, ShoppingCart, Search, Rocket, Workflow, Plug, LineChart, TrendingUp, Briefcase, type LucideIcon } from "lucide-react";
import { useTranslation } from "@/context/LanguageContext";
import type { RoomKey, GalleryPiece } from "@/components/RobotScene";
import { ImpactRoomOverlay } from "@/components/ImpactRoomOverlay";
import { ContactRoomOverlay } from "@/components/ContactRoomOverlay";
import { PortfolioRoomOverlay } from "@/components/PortfolioRoomOverlay";
import { portfolioAPI, automationsAPI, type PortfolioItem, type AutomationItem } from "@/lib/api";

const RobotScene = dynamic(() => import("@/components/RobotScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-11 w-11 animate-spin rounded-full border-2 border-white/10 border-t-[#2ED3FF]" />
    </div>
  ),
});

type OverlayKey = "web" | "ai" | "portfolio" | "impact" | "contact";
const overlayRoom: Record<OverlayKey, RoomKey> = { web: "services", ai: "services", portfolio: "portfolio", impact: "impact", contact: "contact" };

const SERVICES: { key: "web" | "ai"; icon: LucideIcon; es: { title: string; tagline: string }; en: { title: string; tagline: string } }[] = [
  { key: "web", icon: Globe, es: { title: "Desarrollo Web", tagline: "Sitios y tiendas rápidas, medibles y hechas para vender." }, en: { title: "Web Development", tagline: "Fast, measurable sites and stores built to sell." } },
  { key: "ai", icon: Bot, es: { title: "Agentes de IA", tagline: "Automatizaciones y asistentes que trabajan por ti 24/7." }, en: { title: "AI Agents", tagline: "Automations and assistants that work for you 24/7." } },
];

type Point = { icon: LucideIcon; es: { title: string; desc: string }; en: { title: string; desc: string } };
const DETAIL: Record<"web" | "ai", { tint: string; es: { kicker: string; title: string; intro: string }; en: { kicker: string; title: string; intro: string }; points: Point[] }> = {
  web: {
    tint: "#2ED3FF",
    es: { kicker: "Servicio · Desarrollo Web", title: "Desarrollo Web", intro: "Diseñamos y programamos sitios y tiendas a medida — rápidos, medibles y hechos para convertir." },
    en: { kicker: "Service · Web Development", title: "Web Development", intro: "We design and build custom sites and stores — fast, measurable and made to convert." },
    points: [
      { icon: Gauge, es: { title: "Rendimiento real", desc: "Carga en menos de un segundo, optimizado para SEO y móvil." }, en: { title: "Real performance", desc: "Sub-second loads, optimized for SEO and mobile." } },
      { icon: ShoppingCart, es: { title: "Tiendas que venden", desc: "Checkout, pagos y catálogo listos para convertir." }, en: { title: "Stores that sell", desc: "Checkout, payments and catalog built to convert." } },
      { icon: Search, es: { title: "Visible en Google", desc: "SEO técnico y contenido para que te encuentren." }, en: { title: "Found on Google", desc: "Technical SEO and content so customers find you." } },
      { icon: Rocket, es: { title: "A medida", desc: "Código propio, escalable y tuyo." }, en: { title: "Custom", desc: "Your own scalable codebase — you own it." } },
    ],
  },
  ai: {
    tint: "#6E8BFF",
    es: { kicker: "Servicio · Agentes de IA", title: "Agentes de IA", intro: "Creamos asistentes y automatizaciones que trabajan por ti 24/7, conectados a tus herramientas." },
    en: { kicker: "Service · AI Agents", title: "AI Agents", intro: "We build assistants and automations that work for you 24/7, plugged into your tools." },
    points: [
      { icon: Bot, es: { title: "Asistentes 24/7", desc: "Chatbots que atienden y venden a cualquier hora." }, en: { title: "24/7 assistants", desc: "Chatbots that support and sell around the clock." } },
      { icon: Workflow, es: { title: "Automatizaciones", desc: "Conecta tus herramientas y elimina tareas repetitivas." }, en: { title: "Automations", desc: "Connect your tools and kill repetitive work." } },
      { icon: Plug, es: { title: "Integrado", desc: "Se conecta a tu CRM, email, WhatsApp y más." }, en: { title: "Plugged in", desc: "Hooks into your CRM, email, WhatsApp and more." } },
      { icon: LineChart, es: { title: "Medible", desc: "Resultados que puedes ver y mejorar." }, en: { title: "Measurable", desc: "Results you can see and improve." } },
    ],
  },
};

const STOPS = { hero: 0, services: 1 / 3, about: 2 / 3, impact: 1 };
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const near = (c: number, p: number) => 1 - smooth(0.1, 0.26, Math.abs(p - c));

function fade(el: HTMLElement | null, to: number, ms: number) {
  if (!el) return;
  el.style.transition = `opacity ${ms}ms ease-out`;
  el.style.opacity = String(to);
  el.style.pointerEvents = to > 0.5 ? "auto" : "none";
}
function tween(set: (v: number) => void, from: number, to: number, ms: number, done?: () => void) {
  const t0 = performance.now();
  const step = (now: number) => {
    const p = clamp01((now - t0) / ms);
    set(from + (to - from) * p);
    if (p < 1) requestAnimationFrame(step);
    else done?.();
  };
  requestAnimationFrame(step);
}

export default function RobotHeroPreview({ initialRoom }: { initialRoom?: OverlayKey } = {}) {
  const { lang } = useTranslation();
  const es = lang === "es";
  const router = useRouter();

  const sectionRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const fromRoom = useRef<RoomKey | null>(null);
  const toRoom = useRef<RoomKey | null>(null);
  const blend = useRef(0);
  const currentRoom = useRef<RoomKey | null>(null); // where the bot is (null = hub)
  const transitioning = useRef(false);
  const activeOverlay = useRef<OverlayKey | null>(null);
  const runUpdate = useRef<() => void>(() => {});

  const heroRef = useRef<HTMLDivElement>(null);
  const svcRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const impactInfoRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const ov: Record<OverlayKey, React.RefObject<HTMLDivElement | null>> = {
    web: useRef<HTMLDivElement>(null),
    ai: useRef<HTMLDivElement>(null),
    portfolio: useRef<HTMLDivElement>(null),
    impact: useRef<HTMLDivElement>(null),
    contact: useRef<HTMLDivElement>(null),
  };

  // Portfolio data: projects + automations. Feeds both the 3D gallery wall
  // (as framed pieces) and the text panel overlay.
  const [projects, setProjects] = useState<PortfolioItem[]>([]);
  const [automations, setAutomations] = useState<AutomationItem[]>([]);
  useEffect(() => {
    let alive = true;
    Promise.allSettled([portfolioAPI.getAll(), automationsAPI.getAll()]).then(([p, a]) => {
      if (!alive) return;
      if (p.status === "fulfilled") setProjects(p.value.items);
      if (a.status === "fulfilled") setAutomations(a.value.items);
    });
    return () => { alive = false; };
  }, []);
  const allPieces: GalleryPiece[] = useMemo(
    () => [
      ...projects.map((p) => ({ id: p.id, title: p.title, imageUrl: p.imageUrl, description: p.description, link: p.link, kind: "project" as const })),
      ...automations.map((a) => ({ id: a.id, title: a.title, imageUrl: a.mediaUrl, description: a.description, link: null, kind: "automation" as const })),
    ],
    [projects, automations]
  );
  // Sala portfolio: filtro por tipo + páginas de 5 (mostradas en U invertida).
  type PfFilter = "all" | "project" | "automation";
  const [pfFilter, setPfFilter] = useState<PfFilter>("all");
  const [pfPage, setPfPage] = useState(0);
  const filtered = useMemo(() => allPieces.filter((p) => pfFilter === "all" || p.kind === pfFilter), [allPieces, pfFilter]);
  const PF_PER_PAGE = 3;
  const pfPageCount = Math.max(1, Math.ceil(filtered.length / PF_PER_PAGE));
  const pfPageSafe = Math.min(pfPage, pfPageCount - 1);
  const pfVisible = filtered.slice(pfPageSafe * PF_PER_PAGE, pfPageSafe * PF_PER_PAGE + PF_PER_PAGE);
  const pfNext = () => setPfPage((p) => (p + 1) % pfPageCount);
  const pfPrev = () => setPfPage((p) => (p - 1 + pfPageCount) % pfPageCount);
  const pfSetFilter = (f: PfFilter) => { setPfFilter(f); setPfPage(0); };

  // Continuous travel from wherever the bot currently is → the target (a room,
  // or null = back to the hub/tour). Always animates from A to B.
  const travelTo = (target: RoomKey | null, overlayKey: OverlayKey | null) => {
    if (transitioning.current) return;
    transitioning.current = true;
    fromRoom.current = currentRoom.current;
    toRoom.current = target;
    blend.current = 0;
    if (!initialRoom) document.body.style.overflow = "hidden"; // room pages stay scrollable (footer)
    [heroRef, svcRef, aboutRef, impactInfoRef, hintRef].forEach((r) => fade(r.current, 0, 260));
    if (activeOverlay.current) fade(ov[activeOverlay.current].current, 0, 260);
    tween((v) => (blend.current = v), 0, 1, 1500, () => {
      transitioning.current = false;
      currentRoom.current = target;
      fromRoom.current = target;
      blend.current = 0;
      activeOverlay.current = overlayKey;
      if (overlayKey) fade(ov[overlayKey].current, 1, 460);
      if (!target) { if (!initialRoom) document.body.style.overflow = ""; runUpdate.current(); }
    });
  };
  const openRoom = (key: OverlayKey) => (e?: { preventDefault: () => void }) => {
    e?.preventDefault();
    if (transitioning.current) return;
    const targetRoom = overlayRoom[key];
    // Same room (web ↔ ai): swap the overlay in place, no travel.
    if (currentRoom.current === targetRoom) {
      if (activeOverlay.current && activeOverlay.current !== key) fade(ov[activeOverlay.current].current, 0, 240);
      fade(ov[key].current, 1, 360);
      activeOverlay.current = key;
      return;
    }
    travelTo(targetRoom, key);
  };
  // On the home, "Back" returns to the tour in-scene. On a deep-link room page
  // there's no tour to return to, so go to the home.
  const closeRoom = () => { if (initialRoom) router.push("/"); else travelTo(null, null); };

  // Let the global header drive the in-scene rooms while we're on the home. If
  // this handler isn't set (any other page), the header just navigates normally.
  useEffect(() => {
    if (initialRoom) return; // on room pages the header navigates normally
    (window as unknown as { __vytrionGoRoom?: (k: OverlayKey | null) => void }).__vytrionGoRoom = (k) => {
      if (k) openRoom(k)();
      else if (currentRoom.current) closeRoom();
      else window.scrollTo({ top: 0, behavior: "smooth" });
    };
    return () => { delete (window as unknown as { __vytrionGoRoom?: unknown }).__vytrionGoRoom; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let raf = 0;
    const apply = (el: HTMLDivElement | null, vis: number) => {
      if (!el) return;
      el.style.opacity = String(vis);
      el.style.transform = `translateY(${(1 - vis) * 18}px)`;
      el.style.pointerEvents = vis > 0.5 ? "auto" : "none";
    };
    const update = () => {
      raf = 0;
      if (currentRoom.current !== null || transitioning.current) return;
      const section = sectionRef.current;
      if (!section) return;
      const vh = window.innerHeight || 1;
      const total = section.offsetHeight - vh;
      const p = clamp01((window.scrollY - section.offsetTop) / (total || 1));
      progress.current = p;
      apply(heroRef.current, near(STOPS.hero, p));
      apply(svcRef.current, near(STOPS.services, p));
      apply(aboutRef.current, near(STOPS.about, p));
      apply(impactInfoRef.current, near(STOPS.impact, p));
      if (hintRef.current) hintRef.current.style.opacity = String(1 - smooth(0, 0.08, p));
    };
    runUpdate.current = update;
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    // Deep-link: land already IN the room (camera snaps there on frame 1).
    if (initialRoom) {
      const room = overlayRoom[initialRoom];
      currentRoom.current = room;
      fromRoom.current = room;
      toRoom.current = room;
      blend.current = 0;
      activeOverlay.current = initialRoom;
      // NB: no scroll lock here — deep-link room pages stay scrollable so the
      // footer below is reachable. (Rooms opened from the home tour still lock.)
      [heroRef, svcRef, aboutRef, impactInfoRef, hintRef].forEach((r) => { if (r.current) { r.current.style.opacity = "0"; r.current.style.pointerEvents = "none"; } });
      const el = ov[initialRoom].current;
      if (el) { el.style.opacity = "1"; el.style.pointerEvents = "auto"; }
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.body.style.overflow = "";
      if (raf) cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const serviceInner = (key: "web" | "ai") => {
    const d = DETAIL[key];
    const c = es ? d.es : d.en;
    const other: "web" | "ai" = key === "web" ? "ai" : "web";
    return (
      <div className="max-w-lg">
        <button onClick={closeRoom} className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-white/50 transition-colors hover:text-[#2ED3FF]">
          <ArrowLeft className="h-4 w-4" /> {es ? "Volver" : "Back"}
        </button>
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.34em]" style={{ color: d.tint }}>{c.kicker}</p>
        <h2 className="mb-5 text-4xl font-extrabold sm:text-5xl">{c.title}</h2>
        <p className="mb-8 text-lg leading-relaxed text-white/70">{c.intro}</p>
        <div className="mb-9 grid gap-4 sm:grid-cols-2">
          {d.points.map((pt, i) => {
            const pc = es ? pt.es : pt.en;
            return (
              <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-slate-950" style={{ background: `linear-gradient(135deg, ${d.tint}, ${d.tint}99)` }}><pt.icon className="h-5 w-5" /></div>
                <h3 className="mb-1 text-base font-bold">{pc.title}</h3>
                <p className="text-sm text-white/55">{pc.desc}</p>
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={openRoom("contact")} className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-slate-950 transition-all hover:gap-3" style={{ background: `linear-gradient(135deg, ${d.tint}, ${d.tint}bb)` }}>
            <Mail className="h-4 w-4" /> {es ? "Hablemos" : "Let's talk"}
          </button>
          <button onClick={openRoom(other)} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-white/80 transition-all hover:border-white/40 hover:text-white">
            {other === "web" ? (es ? "Ver Desarrollo Web" : "See Web Development") : es ? "Ver Agentes de IA" : "See AI Agents"} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  const roomWrap = "absolute inset-0 z-20 mx-auto flex max-w-7xl flex-col justify-center px-6 py-24 sm:px-10 lg:px-16";

  return (
    <main className="bg-slate-950 text-white">
      <section ref={sectionRef} className="relative" style={{ height: initialRoom ? "100vh" : "400vh" }}>
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_10%,#0b2036_0%,#060b16_55%,#03060d_100%)]" />
          <div className="absolute inset-0">
            <RobotScene progress={progress} fromRoom={fromRoom} toRoom={toRoom} blend={blend} />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/25 to-transparent" />

          {/* HERO (stop 0) */}
          <div ref={heroRef} className="absolute inset-0 z-10 mx-auto flex max-w-7xl flex-col justify-center px-6 sm:px-10 lg:px-16">
            <div className="max-w-lg">
              <div className="mb-6 flex items-center gap-4">
                <span className="h-px w-12 bg-gradient-to-r from-[#2ED3FF] via-[#A7FFFB] to-transparent sm:w-20" />
                <p className="font-mono uppercase text-[#A7FFFB]" style={{ fontSize: "clamp(11px,1vw,13px)", letterSpacing: "0.34em" }}>Vytrion Technologies</p>
              </div>
              <h1 className="font-extrabold uppercase leading-[1.05] text-transparent bg-clip-text bg-gradient-to-b from-[#F7FFFF] via-[#2ED3FF] to-[#2563EB]" style={{ fontSize: "clamp(34px,5vw,72px)", letterSpacing: "0.02em" }}>
                {es ? (<>Construimos<br />tu tecnología</>) : (<>We build<br />your technology</>)}
              </h1>
              <p className="mt-6 max-w-md text-[#C7E4F2]" style={{ fontSize: "clamp(15px,1.4vw,19px)", lineHeight: 1.6 }}>
                {es ? "Desarrollo web y agentes de IA a medida. Baja y te lo enseño." : "Custom web development and AI agents. Scroll down and let me show you."}
              </p>
              <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
                <button onClick={openRoom("contact")} className="inline-flex items-center gap-2 rounded-full border border-[#2ED3FF]/60 bg-[#2ED3FF]/15 px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-[#EAFFFF] backdrop-blur-sm transition-all hover:gap-3 hover:bg-[#2ED3FF]/30">
                  <Mail className="h-4 w-4" /> {es ? "Contacto" : "Contact"}
                </button>
                <button onClick={openRoom("impact")} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-white/80 backdrop-blur-sm transition-all hover:border-white/40 hover:text-white">
                  <TrendingUp className="h-4 w-4" /> {es ? "Impacto" : "Impact"}
                </button>
              </div>
            </div>
          </div>

          {/* SERVICES (stop 1) */}
          <div ref={svcRef} className="absolute inset-0 z-10" style={{ opacity: 0 }}>
            <h2 className="absolute inset-x-0 top-20 text-center">
              <span className="mb-1 block font-semibold uppercase tracking-[0.42em] text-[#A7FFFB]" style={{ fontSize: "clamp(15px,1.9vw,24px)" }}>{es ? "Nuestros" : "Our"}</span>
              <span className="block font-extrabold uppercase leading-[1] text-transparent bg-clip-text bg-gradient-to-b from-[#F7FFFF] via-[#2ED3FF] to-[#2563EB]" style={{ fontSize: "clamp(34px,5vw,64px)", letterSpacing: "0.04em", filter: "drop-shadow(0 8px 26px rgba(0,0,0,0.55))" }}>{es ? "Servicios" : "Services"}</span>
            </h2>
            {SERVICES.map((s, i) => {
              const cc = es ? s.es : s.en;
              const a = ((156 + (i / Math.max(1, SERVICES.length - 1)) * (24 - 156)) * Math.PI) / 180;
              const left = 50 + 34 * Math.cos(a);
              const top = 52 - 30 * Math.sin(a);
              return (
                <div key={s.key} className="group pointer-events-auto absolute w-[min(300px,78vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-md transition-all hover:border-[#2ED3FF]/50 hover:bg-white/[0.09]" style={{ left: `${left}%`, top: `${top}%` }}>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2ED3FF] to-[#2563EB] text-slate-950"><s.icon className="h-5 w-5" /></div>
                  <h3 className="mb-1.5 text-lg font-bold">{cc.title}</h3>
                  <p className="mb-4 text-sm text-white/60">{cc.tagline}</p>
                  <button onClick={openRoom(s.key)} className="inline-flex items-center gap-2 text-sm font-semibold text-[#2ED3FF] transition-all hover:gap-3">{es ? "Saber más" : "Learn more"} <ArrowRight className="h-4 w-4" /></button>
                </div>
              );
            })}
          </div>

          {/* ABOUT (stop 2) — text on the right, room on the left */}
          <div ref={aboutRef} className="absolute inset-0 z-10 mx-auto flex max-w-7xl items-center justify-end px-6 sm:px-10 lg:px-16" style={{ opacity: 0 }}>
            <div className="max-w-lg text-right">
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.4em] text-[#2ED3FF] sm:text-sm">{es ? "Sobre nosotros" : "About us"}</p>
              <h2 className="mb-4 font-extrabold leading-[1.05] text-transparent bg-clip-text bg-gradient-to-b from-[#F7FFFF] via-[#2ED3FF] to-[#2563EB]" style={{ fontSize: "clamp(30px,4.2vw,52px)", filter: "drop-shadow(0 8px 26px rgba(0,0,0,0.55))" }}>{es ? "Un estudio pequeño, resultados grandes" : "A small studio, big results"}</h2>
              <p className="text-white/60" style={{ lineHeight: 1.65 }}>
                {es ? "Diseñamos y programamos a medida, sin plantillas genéricas. Trato directo, entregas rápidas y tecnología que de verdad mueve tu negocio." : "We design and build from scratch — no generic templates. Direct contact, fast delivery, and technology that genuinely moves your business."}
              </p>
            </div>
          </div>

          {/* IMPACT INFO (stop 3) — brief, with a button into the impact room */}
          <div ref={impactInfoRef} className="absolute inset-0 z-10 mx-auto flex max-w-7xl flex-col justify-center px-6 sm:px-10 lg:px-16" style={{ opacity: 0 }}>
            <div className="max-w-lg">
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.4em] text-[#2ED3FF] sm:text-sm">{es ? "Nuestro impacto" : "Our impact"}</p>
              <h2 className="mb-4 font-extrabold leading-[1.05] text-transparent bg-clip-text bg-gradient-to-b from-[#F7FFFF] via-[#2ED3FF] to-[#2563EB]" style={{ fontSize: "clamp(30px,4.2vw,52px)", filter: "drop-shadow(0 8px 26px rgba(0,0,0,0.55))" }}>{es ? "La tecnología también devuelve" : "Technology that gives back"}</h2>
              <p className="mb-6 text-white/60">{es ? "Parte de lo que hacemos se reinvierte en causas que importan." : "Part of what we do goes back to causes that matter."}</p>
              <button onClick={openRoom("impact")} className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#2ED3FF]/60 bg-[#2ED3FF]/15 px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-[#EAFFFF] transition-all hover:gap-3 hover:bg-[#2ED3FF]/30">
                {es ? "Ver impacto" : "See impact"} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* ROOM OVERLAYS */}
          <div ref={ov.web} className={roomWrap} style={{ opacity: 0, pointerEvents: "none" }}>{serviceInner("web")}</div>
          <div ref={ov.ai} className={roomWrap} style={{ opacity: 0, pointerEvents: "none" }}>{serviceInner("ai")}</div>
          <div ref={ov.portfolio} className={roomWrap} style={{ opacity: 0, pointerEvents: "none" }}><PortfolioRoomOverlay onBack={closeRoom} es={es} items={pfVisible} filter={pfFilter} onFilter={pfSetFilter} page={pfPageSafe} pageCount={pfPageCount} onPrev={pfPrev} onNext={pfNext} /></div>
          <div ref={ov.impact} className={roomWrap} style={{ opacity: 0, pointerEvents: "none" }}><ImpactRoomOverlay onBack={closeRoom} es={es} /></div>
          <div ref={ov.contact} className={roomWrap} style={{ opacity: 0, pointerEvents: "none" }}><ContactRoomOverlay onBack={closeRoom} es={es} /></div>

          {/* scroll hint */}
          <div ref={hintRef} className="absolute inset-x-0 bottom-8 z-10 flex justify-center text-[#2ED3FF]/70">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-bounce"><polyline points="6 9 12 15 18 9" /></svg>
          </div>
        </div>
      </section>
    </main>
  );
}
