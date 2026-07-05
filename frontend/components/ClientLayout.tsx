"use client";

import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { LanguageProvider } from "@/context/LanguageContext";
import { ConsentProvider } from "@/context/ConsentContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { LandscapeViewport } from "@/components/LandscapeViewport";
import { CookieConsent } from "@/components/CookieConsent";
import { ConsentScripts } from "@/components/ConsentScripts";
import { Toaster } from "sonner";

// Services-site shell: just the providers the marketing pages need (language +
// cookie consent). The old e-commerce providers (auth/cart/checkout/compare/
// currency) were removed in the pivot to a services-led site.
export function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <LanguageProvider>
      <ConsentProvider>
        <ScrollToTop />
        <LandscapeViewport />
        <Toaster position="top-right" richColors />
        <ConsentScripts />
        <CookieConsent />
        <div className="flex flex-col bg-slate-950" style={{ minHeight: "100svh" }}>
          <Header />
          {/* Gentle per-route fade. Opacity-only (no transform) so the home
              page's sticky scroll scene keeps working. */}
          <motion.main
            key={pathname}
            className="flex-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {children}
          </motion.main>
          <Footer />
        </div>
      </ConsentProvider>
    </LanguageProvider>
  );
}
