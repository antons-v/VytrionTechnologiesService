"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useTranslation } from "@/context/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import logoImage from "../assets/77ac9b30465e2a638fe36d43d6692e10b6bf92e1.png";

// Minimal services-site nav. Bilingual labels come straight from the active
// language (the old i18n `nav.*` keys were e-commerce-specific).
const NAV = [
  { href: "/", es: "Inicio", en: "Home" },
  { href: "/portfolio", es: "Portafolio", en: "Portfolio" },
  { href: "/impact", es: "Impacto", en: "Impact" },
  { href: "/contact", es: "Contacto", en: "Contact" },
];

// Which nav targets are "in-scene" rooms on the home (handled by the 3D tour).
// Anything else (e.g. /portfolio) is a normal page → let the <Link> navigate.
const IN_SCENE = new Set(["/", "/portfolio", "/impact", "/contact"]);

export function Header() {
  const { lang } = useTranslation();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const label = (n: (typeof NAV)[number]) => (lang === "es" ? n.es : n.en);

  // On the home the 3D hero registers a handler so nav clicks trigger the
  // in-scene room travel (impact/contact) instead of a hard navigation. On any
  // other page the handler is absent → the <Link> navigates normally.
  const onNav = (href: string) => (e: React.MouseEvent) => {
    setOpen(false);
    const fn = (window as unknown as { __vytrionGoRoom?: (k: "portfolio" | "impact" | "contact" | null) => void }).__vytrionGoRoom;
    if (!fn || !IN_SCENE.has(href)) return; // no handler, or a normal page → navigate
    e.preventDefault();
    fn(href === "/portfolio" ? "portfolio" : href === "/impact" ? "impact" : href === "/contact" ? "contact" : null);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link href="/" className="flex items-center" onClick={onNav("/")}>
          <img src={logoImage.src} alt="Vytrion Technologies" className="h-7 sm:h-8 md:h-9 w-auto" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 md:flex">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={onNav(n.href)}
                className={`text-sm font-medium uppercase tracking-[0.14em] transition-colors ${
                  active ? "text-[#2ED3FF]" : "text-white/70 hover:text-white"
                }`}
              >
                {label(n)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Link
            href="/contact"
            onClick={onNav("/contact")}
            className="hidden rounded-full border border-[#2ED3FF]/60 bg-[#2ED3FF]/15 px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#EAFFFF] transition-all hover:bg-[#2ED3FF]/30 sm:inline-flex"
          >
            {lang === "es" ? "Hablemos" : "Let's talk"}
          </Link>
          <button
            className="text-white/80 md:hidden"
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="border-t border-white/10 bg-slate-950/95 px-4 py-4 md:hidden">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={onNav(n.href)}
              className="block rounded-lg px-3 py-3 text-sm font-medium uppercase tracking-[0.14em] text-white/80 hover:bg-white/5 hover:text-white"
            >
              {label(n)}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export default Header;
