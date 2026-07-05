import type { Metadata } from "next";
import { TermsOfServicePage } from "@/pages/TermsOfServicePage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms and conditions governing your use of Vytrion Technologies' website and our web development and AI agent services.",
  alternates: { canonical: "/terms-of-service" },
  openGraph: {
    title: "Terms of Service | Vytrion Technologies",
    description:
      "The terms and conditions governing your use of Vytrion Technologies' website and services.",
    url: "/terms-of-service",
  },
};

export default function Page() {
  return <TermsOfServicePage />;
}
