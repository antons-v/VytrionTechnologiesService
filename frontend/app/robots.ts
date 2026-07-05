import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Keep private/account/admin areas out of the index.
      disallow: ["/admin", "/checkout", "/cart", "/profile", "/orders", "/login", "/register", "/verify-2fa", "/verify-email", "/reset-password", "/forgot-password"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
