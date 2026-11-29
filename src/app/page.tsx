import { UserRole } from "@prisma/client";
import { Suspense } from "react";
import { connection } from "next/server";
import { auth } from "@/auth";
import { SiteEditModeControl, StoryCard } from "@/components/fixed-site-editing";
import SectionLoading from "@/components/section-loading";
import { prisma } from "@/lib/prisma";
import { fixedSiteContent, type FixedSiteContentKey } from "@/lib/site-content";
import { siteSections, sectionContentPrefixes } from "@/lib/site-sections";

async function HomeContent() {
  // NextAuth creates request-scoped crypto values while reading the session.
  // Tell Cache Components to render this subtree only once a real request exists.
  await connection();

  const [session, settings, savedContent, publishedPosts] = await Promise.all([
    auth(),
    prisma.siteSettings.findUnique({ where: { id: "global" } }),
    prisma.siteContent.findMany(),
    prisma.post.findMany({ where: { status: "PUBLISHED" }, orderBy: { publishedAt: "desc" }, select: { title: true, slug: true, category: { select: { slug: true, name: true } } } }),
  ]);
  const savedByKey = new Map(savedContent.map((item) => [item.key, item.value]));
  const text = (key: FixedSiteContentKey) => savedByKey.get(key) ?? fixedSiteContent[key].value;
  const isSuperAdmin = session?.user.role === UserRole.SUPER_ADMIN;
  const editMode = isSuperAdmin && settings?.editModeEnabled === true;

  const linkValue = (key: string) => savedByKey.get(key) ?? "";
  const linkHref = (key: string) => {
    const value = linkValue(key).trim();
    if (!value) return "";
    if (/^https?:\/\//i.test(value) || value.startsWith("/")) return value;
    return `/${value}`;
  };
  const linkOptions = publishedPosts.map((post) => ({ value: `/noticia/${post.category.slug}/${post.slug}`, label: `${post.category.name} — ${post.title}` }));

  const sideStories = [
    { imageKey: "home.side.one.image", labelKey: "home.side.one.label", titleKey: "home.side.one.title", bodyKey: "home.side.one.body", linkKey: "home.side.one.link", fallbackHref: "/noticia/general/side-1" },
    { imageKey: "home.side.two.image", labelKey: "home.side.two.label", titleKey: "home.side.two.title", bodyKey: "home.side.two.body", linkKey: "home.side.two.link", fallbackHref: "/noticia/general/side-2" },
  ] as const;
  const bottomStories = siteSections.map((section) => ({
    id: section.slug,
    imageKey: `${sectionContentPrefixes[section.slug]}.one.image`,
    labelKey: `${sectionContentPrefixes[section.slug]}.one.label`,
    titleKey: `${sectionContentPrefixes[section.slug]}.one.title`,
    linkKey: `${sectionContentPrefixes[section.slug]}.one.link`,
    fallbackHref: `/noticia/${section.slug}/one`,
  }) as const);
  const generalSuffixes = ["one", "two", "three"] as const;
  const generalStories = siteSections.map((section, index) => {
    const suffix = generalSuffixes[index] ?? "one";
    return {
      href: `/noticia/${section.slug}/one`,
      imageKey: `home.general.${suffix}.image`,
      labelKey: `home.general.${suffix}.label`,
      titleKey: `home.general.${suffix}.title`,
      bodyKey: `home.general.${suffix}.body`,
      linkKey: `home.general.${suffix}.link`,
    } as const;
  });

  return <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
    {isSuperAdmin && <SiteEditModeControl enabled={editMode} />}

    <section aria-labelledby="featured-title" className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,0.8fr)]">
      <h2 id="featured-title" className="sr-only">Noticias destacadas</h2>
      <StoryCard href={linkHref("home.hero.link") || "/noticia/general/hero"} linkKey="home.hero.link" link={linkValue("home.hero.link")} linkOptions={linkOptions} imageKey="home.hero.image" image={text("home.hero.image")} labelKey="home.hero.eyebrow" label={text("home.hero.eyebrow")} titleKey="home.hero.title" title={text("home.hero.title")} bodyKey="home.hero.body" body={text("home.hero.body")} editMode={editMode} size="hero" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
        {sideStories.map((story) => <StoryCard key={story.imageKey} href={linkHref(story.linkKey) || story.fallbackHref} linkKey={story.linkKey} link={linkValue(story.linkKey)} linkOptions={linkOptions} imageKey={story.imageKey} image={text(story.imageKey)} labelKey={story.labelKey} label={text(story.labelKey)} titleKey={story.titleKey} title={text(story.titleKey)} bodyKey={story.bodyKey} body={text(story.bodyKey)} editMode={editMode} size="side" />)}
      </div>
    </section>

    <section aria-labelledby="main-sections-title" className="mt-14 border-t border-zinc-200 pt-8">
      <div className="mb-5"><p className="text-xs font-black uppercase tracking-[0.25em] text-pink-600">Cobertura diaria</p><h2 id="main-sections-title" className="mt-1 text-2xl font-black text-black sm:text-3xl">Secciones principales</h2></div>
      <div className="grid gap-5 md:grid-cols-2">
        {bottomStories.slice(0, 2).map((story) => <StoryCard key={story.imageKey} href={linkHref(story.linkKey) || story.fallbackHref} linkKey={story.linkKey} link={linkValue(story.linkKey)} linkOptions={linkOptions} sectionId={story.id} imageKey={story.imageKey} image={text(story.imageKey)} labelKey={story.labelKey} label={text(story.labelKey)} titleKey={story.titleKey} title={text(story.titleKey)} editMode={editMode} size="side" />)}
      </div>
    </section>

    <section aria-labelledby="other-sections-title" className="mt-12 border-t border-zinc-200 pt-8">
      <div className="mb-5"><p className="text-xs font-black uppercase tracking-[0.25em] text-pink-600">Más deportes</p><h2 id="other-sections-title" className="mt-1 text-2xl font-black text-black sm:text-3xl">{siteSections.slice(2).map((s) => s.label).join(" y ")}</h2></div>
      <div className="grid gap-5 md:grid-cols-2">
        {bottomStories.slice(2).map((story) => <StoryCard key={story.imageKey} href={linkHref(story.linkKey) || story.fallbackHref} linkKey={story.linkKey} link={linkValue(story.linkKey)} linkOptions={linkOptions} sectionId={story.id} imageKey={story.imageKey} image={text(story.imageKey)} labelKey={story.labelKey} label={text(story.labelKey)} titleKey={story.titleKey} title={text(story.titleKey)} editMode={editMode} size="side" />)}
      </div>
    </section>

    <section aria-labelledby="general-title" className="mt-14 border-t border-zinc-200 pt-8 sm:mt-16 sm:pt-10">
      <div className="mb-6"><p className="text-xs font-black uppercase tracking-[0.25em] text-pink-600">Zirasport</p><h2 id="general-title" className="mt-2 text-3xl font-black tracking-tight text-black sm:text-4xl">Actualidad general</h2></div>
      <div className="grid gap-5 md:grid-cols-3">
        {generalStories.map((story) => <StoryCard key={story.imageKey} href={linkHref(story.linkKey) || story.href} linkKey={story.linkKey} link={linkValue(story.linkKey)} linkOptions={linkOptions} imageKey={story.imageKey} image={text(story.imageKey)} labelKey={story.labelKey} label={text(story.labelKey)} titleKey={story.titleKey} title={text(story.titleKey)} bodyKey={story.bodyKey} body={text(story.bodyKey)} editMode={editMode} size="side" />)}
      </div>
    </section>
  </div>;
}

export default function Home() {
  return <Suspense fallback={<SectionLoading />}><HomeContent /></Suspense>;
}
