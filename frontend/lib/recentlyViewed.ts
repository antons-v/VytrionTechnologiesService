// Lightweight "recently viewed" tracking backed by localStorage.
// No backend needed — purely client-side personalization.

export interface RVProduct {
  id: string;
  title: string;
  price: string;
  slug?: string;
  images?: string[] | null;
  discount?: number;
  category?: string;
}

const KEY = "vt_recently_viewed";
const MAX = 12;

export function addRecentlyViewed(p: RVProduct): void {
  if (typeof window === "undefined" || !p?.id) return;
  try {
    const list = getRecentlyViewed().filter((x) => x.id !== p.id);
    list.unshift({
      id: p.id,
      title: p.title,
      price: p.price,
      slug: p.slug,
      images: p.images ?? null,
      discount: p.discount,
      category: p.category,
    });
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    // ignore quota / serialization errors
  }
}

export function getRecentlyViewed(): RVProduct[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
