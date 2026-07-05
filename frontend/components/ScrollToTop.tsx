"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    // Instant jump — a smooth animated scroll on every route change feels slow,
    // especially on long pages.
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}
