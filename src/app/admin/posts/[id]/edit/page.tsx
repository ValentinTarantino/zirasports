import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/require-admin";
import { updatePostContent } from "@/app/actions/posts";

const DEFAULT_IMAGE = "/brand/MINIATURA_F1_ALL_BOYS_20261002_003446_0000.png";

type EditPageProps = { params: Promise<{ id: string }> };

function stringValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function arrayValue(value: unknown) {
  return Array.isArray(value) ? value.map(stringValue) : [];
}

async function EditPostContent({ id }: { id: string }) {
  await requireSuperAdmin();
  const post = await prisma.post.findUnique({
    where: { id },
    include: { category: true, team: true },
  });
  if (!post) notFound();

  const content = (typeof post.content === "object" && post.content !== null
    ? post.content
    : {}) as Prisma.JsonObject;
  const image = stringValue(content.image) || DEFAULT_IMAGE;
  const paragraphs = arrayValue(content.paragraphs);
  const paragraphTitles = arrayValue(content.paragraphTitles);
  const imageCaption = stringValue(content.imageCaption);
  const metaDate = stringValue(content.metaDate) || post.publishedAt?.toLocaleDateString("es-AR") || "";
  const metaAuthor = stringValue(content.metaAuthor) || post.authorId;
  const media = Array.isArray(content.media) ? content.media : [];

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 text-black sm:px-6 lg:px-8">
      <Link href="/admin/posts" className="text-sm font-bold text-zinc-600 hover:text-black">← Volver a noticias</Link>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-zinc-500">Editar noticia</p>
          <h1 className="mt-2 text-3xl font-black text-black">{post.title}</h1>
          <p className="mt-2 text-sm text-zinc-500">{post.category.name}{post.team ? ` · ${post.team.name}` : ""} · /{post.slug}</p>
        </div>
        <Link href={`/noticia/${post.category.slug}/${post.slug}`} target="_blank" className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-bold text-zinc-800 hover:bg-zinc-100">Ver noticia</Link>
      </div>

      <form action={updatePostContent} className="mt-8 space-y-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <input type="hidden" name="id" value={post.id} />
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-bold text-black">Título<input name="title" required defaultValue={post.title} className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label>
          <label className="block text-sm font-bold text-black">Portada (URL)<input name="image" defaultValue={image} className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label>
        </div>
        <label className="block text-sm font-bold text-black">Subtítulo / resumen<textarea name="excerpt" defaultValue={post.excerpt ?? ""} rows={3} className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label>
        <label className="block text-sm font-bold text-black">Descripción de la portada<input name="imageCaption" defaultValue={imageCaption} className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label>

        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-bold text-black">Fecha mostrada<input name="metaDate" defaultValue={metaDate} className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label>
          <label className="block text-sm font-bold text-black">Firma / autor<input name="metaAuthor" defaultValue={metaAuthor} className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label>
        </div>

        <div className="border-t border-zinc-200 pt-5">
          <h2 className="text-xl font-black">Contenido</h2>
          <div className="mt-4 space-y-5">
            {[1, 2, 3, 4, 5].map((index) => (
              <fieldset key={index} className="rounded-lg border border-zinc-200 p-4">
                <legend className="px-1 text-sm font-black text-zinc-700">Bloque {index}</legend>
                <label className="mt-1 block text-sm font-bold text-black">Título del bloque<input name={`paragraphTitle${index}`} defaultValue={paragraphTitles[index - 1] ?? ""} className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label>
                <label className="mt-4 block text-sm font-bold text-black">Texto<textarea name={`paragraph${index}`} defaultValue={paragraphs[index - 1] ?? ""} rows={5} className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label>
                <label className="mt-4 block text-sm font-bold text-black">Imagen o video del bloque (URL)<input name={`mediaUrl${index}`} defaultValue={typeof media[index - 1] === "object" && media[index - 1] !== null ? stringValue((media[index - 1] as Prisma.JsonObject).url) : ""} className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label>
                <label className="mt-4 block text-sm font-bold text-black">Descripción multimedia<input name={`mediaCaption${index}`} defaultValue={typeof media[index - 1] === "object" && media[index - 1] !== null ? stringValue((media[index - 1] as Prisma.JsonObject).caption) : ""} className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label>
              </fieldset>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-5">
          <button className="rounded-lg bg-black px-5 py-3 font-bold text-white hover:bg-zinc-800">Guardar cambios</button>
          <Link href="/admin/posts" className="rounded-lg border border-zinc-300 px-5 py-3 font-bold text-zinc-700 hover:bg-zinc-100">Cancelar</Link>
        </div>
      </form>
    </section>
  );
}

export default async function EditPostPage({ params }: EditPageProps) {
  const { id } = await params;
  return <Suspense fallback={<p className="p-8 text-zinc-600">Cargando editor...</p>}><EditPostContent id={id} /></Suspense>;
}
