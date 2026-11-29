export const siteSections = [
  { slug: "liga-argentina", href: "/liga-argentina", label: "Liga Argentina" },
  { slug: "liga-espanola", href: "/liga-espanola", label: "Liga Española" },
  { slug: "seleccion", href: "/seleccion", label: "Selección Argentina" },
] as const;

export type SiteSectionSlug = (typeof siteSections)[number]["slug"];

export const sectionContentPrefixes = {
  "liga-argentina": "section.liga-argentina",
  "liga-espanola": "section.liga-espanola",
  seleccion: "section.seleccion",
} as const satisfies Record<SiteSectionSlug, string>;

export const legacySectionRedirects = {
  masculino: "/liga-argentina",
  femenino: "/liga-espanola",
  f1: "/",
} as const;

export function isSiteSectionSlug(value: string): value is SiteSectionSlug {
  return siteSections.some((section) => section.slug === value);
}
