import { permanentRedirect } from "next/navigation";

// Legacy alias — consolidate into the canonical /terms-of-service URL.
export default function Page() {
  permanentRedirect("/terms-of-service");
}
