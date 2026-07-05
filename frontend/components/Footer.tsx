"use client";

import { Instagram, Mail } from "lucide-react";
import type { SVGProps } from "react";
import Link from "next/link";
import { useTranslation } from "@/context/LanguageContext";
import { useConsent } from "@/context/ConsentContext";

// X (formerly Twitter) brand mark — lucide dropped it.
function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const SOCIAL = [
  { Icon: Instagram, href: "https://www.instagram.com/vytriontechnologies/", label: "Instagram" },
  { Icon: XIcon, href: "https://x.com", label: "X" },
];

export function Footer() {
  const { lang } = useTranslation();
  const { openSettings } = useConsent();
  const es = lang === "es";

  const NAV = [
    { href: "/services", label: es ? "Servicios" : "Services" },
    { href: "/impact", label: es ? "Impacto" : "Impact" },
    { href: "/faq", label: "FAQ" },
    { href: "/contact", label: es ? "Contacto" : "Contact" },
    { href: "/terms-of-service", label: es ? "Términos" : "Terms" },
    { href: "/privacy-policy", label: es ? "Privacidad" : "Privacy" },
  ];

  return (
    <footer className="relative z-10 border-t border-white/10 bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:px-10">
        <div className="grid gap-10 md:grid-cols-[1fr_auto_0.5fr] md:items-start">
          {/* Brand */}
          <div className="max-w-sm">
            <h2 className="mb-3 text-xl font-extrabold uppercase tracking-[0.28em] text-transparent bg-clip-text bg-gradient-to-r from-[#EAFFFF] via-[#2ED3FF] to-[#2563EB]">
              VYTRION TECHNOLOGIES
            </h2>
            <p className="mb-5 text-sm leading-relaxed text-white/50">
              {es
                ? "De la idea al lanzamiento: desarrollo web personalizado y agentes de IA inteligentes diseñados para optimizar tus operaciones, involucrar a tus clientes y hacer crecer tu negocio."
                : "From concept to launch — custom web development and intelligent AI agents designed to streamline your operations, engage your customers, and grow your business."}
            </p>
            <a
              href="mailto:vytrion@vytriontechnologies.com"
              className="mb-6 inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-[#2ED3FF]"
            >
              <Mail className="h-4 w-4 text-[#2ED3FF]" />
              vytrion@vytriontechnologies.com
            </a>
            <div className="flex gap-3">
              {SOCIAL.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-white transition-all hover:-translate-y-0.5 hover:border-[#2ED3FF]/50 hover:text-[#2ED3FF]"
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </a>
              ))}
            </div>
          </div>

          {/* Nav — dos filas de tres, centrado en el footer (fila 1 = Servicios,
              Impacto, FAQ; fila 2 = Contacto, Términos, Privacidad). */}
          <nav className="grid grid-cols-3 justify-items-center gap-x-32 gap-y-10">
            {NAV.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm text-white/60 transition-colors hover:text-[#2ED3FF]">
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Columna espejo para que el nav quede centrado en escritorio */}
          <div className="hidden md:block" />
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-xs text-white/40" suppressHydrationWarning>
            © {new Date().getFullYear()} Vytrion Technologies.{" "}
            {es ? "Todos los derechos reservados." : "All rights reserved."}
          </p>
          <button onClick={openSettings} className="text-xs text-white/40 transition-colors hover:text-[#2ED3FF]">
            {es ? "Configurar cookies" : "Cookie settings"}
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
