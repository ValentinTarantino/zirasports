import { prisma } from "@/lib/prisma";
import { legacySectionRedirects, siteSections } from "@/lib/site-sections";

const activeCategorySlugs = siteSections.map((section) => section.slug);
const inactiveCategorySlugs = Object.keys(legacySectionRedirects);

export async function ensureSiteCategories() {
  await prisma.$transaction([
    ...siteSections.map((section) => prisma.category.upsert({
      where: { slug: section.slug },
      update: { name: section.label, isActive: true },
      create: { name: section.label, slug: section.slug },
    })),
    prisma.category.updateMany({
      where: { slug: { in: inactiveCategorySlugs } },
      data: { isActive: false },
    }),
  ]);

  return prisma.category.findMany({
    where: { slug: { in: activeCategorySlugs }, isActive: true },
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
}
