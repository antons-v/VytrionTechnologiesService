import type { Metadata } from "next";
import RobotHeroPreview from "@/pages/RobotHeroPreview";

export const metadata: Metadata = {
  title: "Robot hero (preview)",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <RobotHeroPreview />;
}
