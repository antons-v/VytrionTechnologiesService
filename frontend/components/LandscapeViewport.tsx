"use client";

import { useEffect } from "react";

// When a device is held in landscape (horizontal) orientation and is not very
// small, render the full desktop layout instead of the mobile one. We do this
// by swapping the viewport meta width to a fixed desktop width so the browser
// lays the page out at desktop sizes and scales it to fit the screen — the web
// "looks the same" as on a computer. Very small screens keep device-width so
// the mobile layout stays usable.
const DESKTOP_WIDTH = 1280;
// Below this width (the longer side, since we only act in landscape) the device
// is considered "very small" and keeps the mobile layout.
const SMALL_LANDSCAPE_MAX = 640;

export function LandscapeViewport() {
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "viewport";
      document.head.appendChild(meta);
    }

    const apply = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isLandscape = w > h;
      // Already a wide screen (desktop / large tablet): nothing to force.
      const alreadyDesktop = w >= DESKTOP_WIDTH;

      if (isLandscape && !alreadyDesktop && w >= SMALL_LANDSCAPE_MAX) {
        meta!.setAttribute("content", `width=${DESKTOP_WIDTH}`);
      } else {
        meta!.setAttribute("content", "width=device-width, initial-scale=1");
      }
    };

    apply();
    window.addEventListener("resize", apply);
    window.addEventListener("orientationchange", apply);
    return () => {
      window.removeEventListener("resize", apply);
      window.removeEventListener("orientationchange", apply);
    };
  }, []);

  return null;
}
