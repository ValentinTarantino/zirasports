import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const teamId = String(body.teamId ?? "");
    const name = String(body.name ?? "").trim();
    if (!teamId || !name) {
      return NextResponse.json({ error: "Faltan datos obligatorios" }, { status: 400 });
    }
    const team = await prisma.team.findUnique({ where: { id: teamId }, select: { id: true } });
    if (!team) return NextResponse.json({ error: "Equipo no encontrado" }, { status: 404 });

    const player = await prisma.player.create({
      data: {
        teamId,
        name,
        position: body.position ? String(body.position).trim() : null,
        photoUrl: body.photoUrl ? String(body.photoUrl).trim() : null,
        isInjured: Boolean(body.isInjured),
        isStarter: body.isStarter !== false && !body.isStaff,
        isStaff: Boolean(body.isStaff),
        lineupOrder: Number(body.lineupOrder) || 0,
      },
    });
    return NextResponse.json({ player });
  } catch (error) {
    if (error instanceof Error && error.message.includes("redirect")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    console.error("Error creating player:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
