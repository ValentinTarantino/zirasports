import { redirect } from "next/navigation";
import { legacySectionRedirects } from "@/lib/site-sections";

export default function F1Redirect() {
  redirect(legacySectionRedirects.f1);
}
