"use client";

import { useEffect, useRef, useState } from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Delay in ms before the reveal transition starts (for staggering). */
  delay?: number;
  /** Only reveal once (default) or re-trigger every time it enters view. */
  once?: boolean;
}

/**
 * Wraps content in a fade-up-on-scroll reveal. Uses IntersectionObserver and
 * the `.vt-reveal` / `.vt-in` classes from animations.css (reduced-motion safe).
 */
export function Reveal({ children, className = "", delay = 0, once = true }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          if (once) io.disconnect();
        } else if (!once) {
          setShown(false);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [once]);

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`vt-reveal ${shown ? "vt-in" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export default Reveal;
