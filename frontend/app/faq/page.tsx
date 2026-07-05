import type { Metadata } from "next";
import { FAQPage } from "@/pages/FAQPage";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about our web development and AI agent services: process, timelines, pricing, ownership, and support.",
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "FAQ | Vytrion Technologies",
    description:
      "Common questions about our web development and AI agent services: process, pricing, ownership, and support.",
    url: "/faq",
  },
};

export default function Page() {
  return <FAQPage />;
}
