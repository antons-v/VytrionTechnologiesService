import type { Metadata } from "next";
import { ServicesPage } from "@/pages/ServicesPage";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Custom web development and AI agents, built by Vytrion Technologies to move your business forward.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Services | Vytrion Technologies",
    description:
      "Custom web development and AI agents that move your business forward.",
    url: "/services",
  },
};

export default function Page() {
  return <ServicesPage />;
}
