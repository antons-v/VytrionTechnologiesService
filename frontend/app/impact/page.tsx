import type { Metadata } from "next";
import RobotHeroPreview from "@/pages/RobotHeroPreview";

export const metadata: Metadata = {
  title: "Impact",
  description:
    "Every month Vytrion Technologies donates 15% of its revenue to causes that drive human progress.",
  alternates: { canonical: "/impact" },
  openGraph: {
    title: "Impact | Vytrion Technologies",
    description:
      "We set aside 15% of every sale and donate it each month.",
    url: "/impact",
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function Page() {
  return <RobotHeroPreview initialRoom="impact" />;
}
