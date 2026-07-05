import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      // This project uses a deliberate, mixed image strategy: brand logos and
      // avatars load eagerly, the product/hero images are LCP-critical (must not
      // lazy-load), upload previews use blob:/data: URLs, and several images
      // carry custom onError fallbacks. Content thumbnails already route through
      // the custom <ImageWithFallback> optimizer (AVIF/WebP via /_next/image).
      // Blanket-converting the remaining raw <img> to next/image would risk
      // LCP/layout regressions, so the rule is disabled intentionally.
      "@next/next/no-img-element": "off",
    },
  },
]);

export default eslintConfig;
