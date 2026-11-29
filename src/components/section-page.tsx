import { UserRole } from "@prisma/client";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { auth } from "@/auth";
import { SiteEditModeControl, StoryCard } from "@/components/fixed-site-editing";
import PostInlineText from "@/components/post-inline-text";
import { prisma } from "@/lib/prisma";
import { fixedSiteContent, type FixedSiteContentKey } from "@/lib/site-content";
import type { SiteSectionSlug } from "@/lib/site-sections";

const sectionStories: Partial<Record<SiteSectionSlug, readonly string[]>> = {
  seleccion: ["section.seleccion.one", "section.seleccion.two", "section.seleccion.three"],
};

async function SectionContent({ slug, teamSlug }: { slug: SiteSectionSlug; teamSlug?: string }) {
  await connection();

  const [session, settings, savedContent, publishedPosts] = await Promise.all([
    auth(),
    prisma.siteSettings.findUnique({ where: { id: "global" } }),
    prisma.siteContent.findMany(),
    prisma.post.findMany({ where: { status: "PUBLISHED", category: { slug }, ...(teamSlug ? { team: { slug: teamSlug } } : {}) }, orderBy: { publishedAt: "desc" }, include: { category: true } }),
  ]);
  const savedByKey = new Map(savedContent.map((item) => [item.key, item.value]));
  const text = (key: FixedSiteContentKey) => savedByKey.get(key) ?? fixedSiteContent[key].value;
  const isSuperAdmin = session?.user.role === UserRole.SUPER_ADMIN;
  const editMode = isSuperAdmin && settings?.editModeEnabled === true;

  return <section className="bg-transparent">
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {isSuperAdmin && <SiteEditModeControl enabled={editMode} />}
      <div className="grid gap-5 md:grid-cols-2">
        {(sectionStories[slug] ?? []).map((prefix, index) => {
          const story = prefix.split(".").pop() ?? "one";
          const imageKey = `${prefix}.image` as FixedSiteContentKey;
          const labelKey = `${prefix}.label` as FixedSiteContentKey;
          const titleKey = `${prefix}.title` as FixedSiteContentKey;
          const bodyKey = `${prefix}.body` as FixedSiteContentKey;
          return <StoryCard key={prefix} imageKey={imageKey} image={text(imageKey)} labelKey={labelKey} label={text(labelKey)} titleKey={titleKey} title={text(titleKey)} bodyKey={bodyKey} body={text(bodyKey)} editMode={editMode} size={index === 0 ? "hero" : "side"} wide={index === 0} href={`/noticia/${slug}/${story}`} />;
        })}
        {publishedPosts.map((post) => {
          const image = typeof post.content === "object" && post.content !== null && "image" in post.content && typeof post.content.image === "string" ? post.content.image : "/brand/MINIATURA_F1_ALL_BOYS_20261002_003446_0000.png";
          if (editMode) {
            return <div key={post.id} className="overflow-hidden rounded-xl bg-zinc-900 text-white ring-2 ring-sky-400">
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image src={image} alt={post.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                <p className="absolute bottom-4 left-5 text-xs font-black uppercase tracking-widest text-pink-300">{post.category.name}</p>
              </div>
              <div className="space-y-2 p-4">
                <PostInlineText id={post.id} name="title" value={post.title} label="título" editMode as="h2" className="text-xl font-black leading-tight text-white sm:text-2xl" />
                <PostInlineText id={post.id} name="excerpt" value={post.excerpt ?? ""} label="subtítulo / resumen" editMode multiline className="text-sm leading-5 text-zinc-200" />
                <PostInlineText id={post.id} name="image" value={image} label="portada (URL de imagen)" editMode className="text-sm text-zinc-200" />
              </div>
            </div>;
          }
          return <Link key={post.id} href={`/noticia/${slug}/${post.slug}`} className="relative block aspect-[16/9] overflow-hidden rounded-xl bg-zinc-900 text-white"><Image src={image} alt={post.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" /><div className="absolute inset-x-0 bottom-0 p-5"><p className="text-xs font-black uppercase tracking-widest text-pink-300">{post.category.name}</p><h2 className="mt-2 text-xl font-black leading-tight text-white sm:text-2xl">{post.title}</h2>{post.excerpt && <p className="mt-3 text-sm leading-5 text-zinc-200">{post.excerpt}</p>}</div></Link>;
        })}
      </div>
    </div>
  </section>;
}

export function SectionPage({ slug, teamSlug }: { slug: SiteSectionSlug; teamSlug?: string }) {
  return <SectionContent slug={slug} teamSlug={teamSlug} />;
}
