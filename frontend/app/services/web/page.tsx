import type { Metadata } from "next";
import RobotHeroPreview from "@/pages/RobotHeroPreview";

export const metadata: Metadata = {
  title: "Web Development",
  description:
    "Fast, modern websites and online stores built by Vytrion Technologies — custom design, SEO and secure payments.",
  alternates: { canonical: "/services/web" },
  openGraph: {
    title: "Web Development | Vytrion Technologies",
    description:
      "Fast, modern websites and online stores that convert.",
    url: "/services/web",
  },
};

export default function Page() {
  return <RobotHeroPreview initialRoom="web" />;
}
