// ─── EJEMPLO DE ARCHIVO .ts ──────────────────────────────────────────────────
// Un .ts es TypeScript "puro" (lógica y datos, SIN JSX/HTML). Aquí solo hay
// constantes y una función que otros archivos importan.
//   • `export const X = ...`  → deja X disponible para: import { X } from "@/lib/site"
//   • `process.env.NOMBRE`    → lee una variable de entorno (de .env.local o del
//     hosting). Sirve para cambiar valores por entorno SIN tocar el código.
//   • Las que empiezan por NEXT_PUBLIC_ también son visibles en el navegador.
// Este archivo centraliza los datos de marca / SEO (metadata, sitemap, JSON-LD).
// ─────────────────────────────────────────────────────────────────────────────

// URL pública del sitio. Usa la variable de entorno si existe; si no, el valor
// por defecto. .replace(/\/$/, "") quita una "/" final (regex: \/ = barra, $ = fin).
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.vytriontechnologies.com"
).replace(/\/$/, "");

export const SITE_NAME = "Vytrion Technologies"; // nombre de marca (<title>, footer, JSON-LD…)

export const SITE_SLOGAN = "We don't wait for the future — we build it."; // eslogan

// Descripción por defecto (meta description) — la que sale en Google/redes.
export const SITE_DESCRIPTION =
  "Vytrion Technologies creates the next generation of technology focused on innovation, protection, and human progress. We don't wait for the future — we build it.";

// Imagen que se ve al compartir el enlace (Open Graph / Twitter). Ideal 1200×630 px.
export const SITE_OG_IMAGE = "/images/hero2.0.png";

export const SITE_CONTACT_EMAIL = "vytrion@vytriontechnologies.com"; // email de contacto

// backendRoot(): devuelve la URL base del backend para peticiones del servidor
// (sitemap, etc.). En orden: variable de entorno → producción → local (:5000).
export function backendRoot(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "") || // quita "/api" del final si lo tiene
    (process.env.NODE_ENV === "production" // ¿estamos en producción?
      ? "https://vytrion-backend.vercel.app" // sí → backend desplegado
      : "http://localhost:5000") // no (desarrollo) → backend local
  );
}
