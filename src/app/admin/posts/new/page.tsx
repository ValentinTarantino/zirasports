import { redirect } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { ensureSiteCategories } from "@/lib/site-categories";

async function createPost(formData: FormData) {
  "use server";
  const user = await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const categoryId = String(formData.get("categoryId") ?? "");
  const teamId = String(formData.get("teamId") ?? "") || null;
  const excerpt = String(formData.get("excerpt") ?? "").trim() || "Esta es una noticia de prueba de Zirasport. Podés editar este texto antes de publicarla.";
  if (!title || !slug || !categoryId) return;

  const category = await prisma.category.findFirst({ where: { id: categoryId, isActive: true }, select: { id: true } });
  if (!category) return;

  if (teamId) {
    const team = await prisma.team.findFirst({ where: { id: teamId, isActive: true }, select: { id: true } });
    if (!team) return;
  }

  await prisma.post.create({ data: { title, slug, excerpt, categoryId, teamId, authorId: user.id, content: { type: "doc", image: "/brand/MINIATURA_F1_ALL_BOYS_20261002_003446_0000.png", content: [{ type: "paragraph", content: [{ type: "text", text: excerpt }] }] } } });
  redirect("/admin/posts");
}

async function NewPostContent() {
  await requireAdmin();
  const [categories, teams] = await Promise.all([
    ensureSiteCategories(),
    prisma.team.findMany({
      where: { isActive: true },
      select: { id: true, name: true, liga: true, division: true },
      orderBy: [{ liga: "asc" }, { division: "asc" }, { name: "asc" }],
    }),
  ]);
  return <section className="mx-auto w-full max-w-3xl px-4 py-10 text-black sm:px-6 lg:px-8"><p className="text-sm font-bold uppercase tracking-[0.25em] text-zinc-500">Contenido</p><h1 className="mt-2 text-3xl font-black text-black">Nueva noticia</h1><form action={createPost} className="mt-8 space-y-5 rounded-xl border border-zinc-200 bg-white p-6 text-black"><label className="block text-sm font-bold text-black">Titulo<input name="title" required className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label><label className="block text-sm font-bold text-black">Slug<input name="slug" required placeholder="titulo-de-la-noticia" className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label><label className="block text-sm font-bold text-black">Categoria<select name="categoryId" required className="mt-2 block w-full appearance-auto rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black"><option value="">Seleccionar...</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label className="block text-sm font-bold text-black">Equipo (opcional)<select name="teamId" className="mt-2 block w-full appearance-auto rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black"><option value="">Sin equipo específico</option>{teams.map((team) => <option key={team.id} value={team.id}>{team.liga} - {team.division} - {team.name}</option>)}</select></label><label className="block text-sm font-bold text-black">Resumen<textarea name="excerpt" rows={4} className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black" /></label><button className="rounded-lg bg-black px-5 py-3 font-bold text-white">Guardar borrador</button></form></section>;
}

export default function NewPostPage() {
  return <Suspense fallback={<p className="p-8 text-zinc-600">Cargando editor...</p>}><NewPostContent /></Suspense>;
}