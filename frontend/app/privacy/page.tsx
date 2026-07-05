import { permanentRedirect } from "next/navigation";

// Legacy alias — consolidate into the canonical /privacy-policy URL.
export default function Page() {
  permanentRedirect("/privacy-policy");
}
