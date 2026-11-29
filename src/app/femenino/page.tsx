import { redirect } from "next/navigation";
import { legacySectionRedirects } from "@/lib/site-sections";

export default function FemeninoRedirect() {
  redirect(legacySectionRedirects.femenino);
}
