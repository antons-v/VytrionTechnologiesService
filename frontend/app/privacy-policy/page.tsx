import type { Metadata } from "next";
import { PrivacyPolicyPage } from "@/pages/PrivacyPolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Vytrion Technologies collects, uses, and protects your personal data, in line with GDPR and applicable data-protection laws.",
  alternates: { canonical: "/privacy-policy" },
  openGraph: {
    title: "Privacy Policy | Vytrion Technologies",
    description:
      "How Vytrion Technologies collects, uses, and protects your personal data.",
    url: "/privacy-policy",
  },
};

export default function Page() {
  return <PrivacyPolicyPage />;
}
