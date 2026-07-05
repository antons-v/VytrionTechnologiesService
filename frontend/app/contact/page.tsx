import type { Metadata } from "next";
import RobotHeroPreview from "@/pages/RobotHeroPreview";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Vytrion Technologies. Reach our team for partnerships, support, and questions about building technology for human progress.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact | Vytrion Technologies",
    description:
      "Reach the Vytrion Technologies team for partnerships, support, and questions.",
    url: "/contact",
  },
};

export default function Page() {
  return <RobotHeroPreview initialRoom="contact" />;
}
