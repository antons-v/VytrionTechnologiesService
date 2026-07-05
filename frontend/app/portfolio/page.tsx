import type { Metadata } from "next";
import RobotHeroPreview from "@/pages/RobotHeroPreview";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Selected projects and automations built by Vytrion Technologies — custom web development and AI agents in action.",
  alternates: { canonical: "/portfolio" },
  openGraph: {
    title: "Portfolio | Vytrion Technologies",
    description: "Selected projects and automations built by Vytrion Technologies.",
    url: "/portfolio",
  },
};

export default function Page() {
  return <RobotHeroPreview initialRoom="portfolio" />;
}
