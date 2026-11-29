import { Suspense } from "react";
import { LigaArgentinaPage as LigaArgentinaContent } from "@/components/liga-argentina-page";
import SectionLoading from "@/components/section-loading";
import { SectionPage } from "@/components/section-page";
import { prisma } from "@/lib/prisma";
import { ensureSiteCategories } from "@/lib/site-categories";

export const dynamic = "force-dynamic";

export default async function LigaArgentinaPage({
  searchParams,
}: {
  searchParams: Promise<{ equipo?: string | string[] }>;
}) {
  const { equipo } = await searchParams;
  const teamSlug = Array.isArray(equipo) ? equipo[0] : equipo;

  const [categories, teams] = await Promise.all([
    ensureSiteCategories(),
    prisma.team.findMany({
      where: { isActive: true },
      select: { id: true, name: true, slug: true, liga: true, division: true },
      orderBy: [{ liga: "asc" }, { division: "asc" }, { name: "asc" }],
    }),
  ]);

  return (
    <>
      <Suspense fallback={<SectionLoading />}>
        <LigaArgentinaContent categories={categories} teams={teams} selectedTeamSlug={teamSlug} />
      </Suspense>
      <Suspense fallback={<SectionLoading />}>
        <SectionPage slug="liga-argentina" teamSlug={teamSlug} />
      </Suspense>
    </>
  );
}
