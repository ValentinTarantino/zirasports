import { redirect } from "next/navigation";
import { legacySectionRedirects } from "@/lib/site-sections";

export default function MasculinoRedirect() {
  redirect(legacySectionRedirects.masculino);
}
