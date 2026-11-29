import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.position !== undefined) data.position = body.position ? String(body.position).trim() : null;
    if (body.photoUrl !== undefined) data.photoUrl = body.photoUrl ? String(body.photoUrl).trim() : null;
    if (body.isInjured !== undefined) data.isInjured = Boolean(body.isInjured);
    if (body.isStarter !== undefined) data.isStarter = Boolean(body.isStarter);
    if (body.isStaff !== undefined) {
      data.isStaff = Boolean(body.isStaff);
      if (body.isStaff) data.isStarter = false;
    }
    if (body.lineupOrder !== undefined) data.lineupOrder = Number(body.lineupOrder) || 0;

    const player = await prisma.player.update({ where: { id }, data });
    return NextResponse.json({ player });
  } catch (error) {
    if (error instanceof Error && error.message.includes("redirect")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    console.error("Error updating player:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    await prisma.player.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message.includes("redirect")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    console.error("Error deleting player:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
