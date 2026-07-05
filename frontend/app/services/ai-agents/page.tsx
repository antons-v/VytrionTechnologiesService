import type { Metadata } from "next";
import RobotHeroPreview from "@/pages/RobotHeroPreview";

export const metadata: Metadata = {
  title: "AI Agents",
  description:
    "Intelligent AI agents built by Vytrion Technologies — customer support, sales and automation, available 24/7.",
  alternates: { canonical: "/services/ai-agents" },
  openGraph: {
    title: "AI Agents | Vytrion Technologies",
    description:
      "Intelligent assistants that automate your day-to-day.",
    url: "/services/ai-agents",
  },
};

export default function Page() {
  return <RobotHeroPreview initialRoom="ai" />;
}
