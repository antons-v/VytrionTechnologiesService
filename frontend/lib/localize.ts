import type { Lang } from "@/lib/i18n";

// ─── Dynamic DB content localization ──────────────────────────────────────────
// Products, projects, blog posts, services and categories store an English
// value in `<field>` and an optional Spanish value in `<field>Es` (filled by the
// admin, optionally via the "Auto-translate" button). This helper returns the
// Spanish value when the language is ES and a non-empty translation exists,
// otherwise it falls back to the English original.
//
// IMPORTANT: use this for DISPLAY ONLY. Keep using the original English fields
// for routing, filtering and category matching (e.g. ?category=<name>), which
// are keyed on the canonical English value.

function isNonEmpty(v: unknown): boolean {
  if (Array.isArray(v)) return v.length > 0;
  return v != null && String(v).trim() !== "";
}

/** Localized string field, e.g. localized(product, "title", lang). */
export function localized(
  item: Record<string, any> | null | undefined,
  field: string,
  lang: Lang
): string {
  if (!item) return "";
  if (lang === "es") {
    const es = item[`${field}Es`];
    if (isNonEmpty(es)) return es as string;
  }
  return (item[field] ?? "") as string;
}

/** Localized array field (e.g. service/project "features"). */
export function localizedArray(
  item: Record<string, any> | null | undefined,
  field: string,
  lang: Lang
): string[] {
  if (!item) return [];
  if (lang === "es") {
    const es = item[`${field}Es`];
    if (Array.isArray(es) && es.length > 0) return es as string[];
  }
  const base = item[field];
  return Array.isArray(base) ? (base as string[]) : [];
}

/** Localized category name. Categories use `name` / `nameEs`. */
export function localizedCategoryName(
  cat: { name?: string; nameEs?: string | null } | null | undefined,
  lang: Lang
): string {
  if (!cat) return "";
  if (lang === "es" && isNonEmpty(cat.nameEs)) return cat.nameEs as string;
  return cat.name ?? "";
}
