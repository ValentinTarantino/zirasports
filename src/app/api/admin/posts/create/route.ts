import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin();
    const formData = await request.formData();

    const title = String(formData.get("title") ?? "").trim();
    const slug = String(formData.get("slug") ?? "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const categoryId = String(formData.get("categoryId") ?? "");
    const teamId = String(formData.get("teamId") ?? "") || null;
    const excerpt = String(formData.get("excerpt") ?? "").trim() || "Esta es una noticia de prueba de Zirasport. Podés editar este texto antes de publicarla.";

    if (!title || !slug || !categoryId) {
      return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 });
    }

    const category = await prisma.category.findFirst({ where: { id: categoryId, isActive: true }, select: { id: true } });
    if (!category) {
      return NextResponse.json({ error: "Categoría inválida o desactivada" }, { status: 400 });
    }

    if (teamId) {
      const team = await prisma.team.findFirst({ where: { id: teamId, isActive: true }, select: { id: true } });
      if (!team) {
        return NextResponse.json({ error: "Equipo inválido o desactivado" }, { status: 400 });
      }
    }

    const existingPost = await prisma.post.findUnique({ where: { slug } });
    if (existingPost) {
      return NextResponse.json({ error: "Ya existe una noticia con este slug" }, { status: 400 });
    }

    await prisma.post.create({
      data: {
        title,
        slug,
        excerpt,
        categoryId,
        teamId,
        authorId: user.id,
        status: "PUBLISHED",
        publishedAt: new Date(),
        content: {
          type: "doc",
          image: "/brand/MINIATURA_F1_ALL_BOYS_20261002_003446_0000.png",
          content: [{ type: "paragraph", content: [{ type: "text", text: excerpt }] }],
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message.includes("redirect")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    console.error("Error creating post:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}