// Single source of truth for the services we offer. Used by the Services index
// (the cards) and by each service landing page. All user-facing strings are
// i18n keys resolved at render time under the `services.*` namespace.

export interface ServiceDef {
  slug: string;
  href: string;
  // i18n keys
  titleKey: string;
  taglineKey: string;
  introKey: string;
  bulletKeys: string[];
  // lucide-react icon name (resolved in the component to keep this module pure)
  icon: "Globe" | "Bot";
}

export const SERVICES: ServiceDef[] = [
  {
    slug: "web",
    href: "/services/web",
    titleKey: "services.webTitle",
    taglineKey: "services.webTagline",
    introKey: "services.webIntro",
    bulletKeys: [
      "services.webBullet1",
      "services.webBullet2",
      "services.webBullet3",
      "services.webBullet4",
    ],
    icon: "Globe",
  },
  {
    slug: "ai-agents",
    href: "/services/ai-agents",
    titleKey: "services.aiTitle",
    taglineKey: "services.aiTagline",
    introKey: "services.aiIntro",
    bulletKeys: [
      "services.aiBullet1",
      "services.aiBullet2",
      "services.aiBullet3",
      "services.aiBullet4",
    ],
    icon: "Bot",
  },
];

export function getService(slug: string): ServiceDef | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
