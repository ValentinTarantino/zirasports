import { Suspense } from "react";
import SectionLoading from "@/components/section-loading";
import { SectionPage } from "@/components/section-page";

export const dynamic = "force-dynamic";

export default function LigaEspanolaPage() {
  return (
    <Suspense fallback={<SectionLoading />}>
      <SectionPage slug="liga-espanola" />
    </Suspense>
  );
}
