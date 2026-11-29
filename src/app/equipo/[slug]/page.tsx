import { notFound } from "next/navigation";
import { connection } from "next/server";
import { UserRole } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { TeamLineup, type LineupPlayer } from "@/components/team-lineup";

export const dynamic = "force-dynamic";

const adminRoles: UserRole[] = [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.EDITOR];

export default async function EquipoPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const session = await auth();
  const isAdmin = !!session?.user?.role && adminRoles.includes(session.user.role as UserRole);

  const team = await prisma.team.findFirst({ where: { slug, isActive: true } });
  if (!team) notFound();

  const players = await prisma.player.findMany({
    where: { teamId: team.id },
    orderBy: [{ isStarter: "desc" }, { lineupOrder: "asc" }, { name: "asc" }],
  });

  const lineupPlayers: LineupPlayer[] = players.map((p) => ({
    id: p.id,
    name: p.name,
    position: p.position,
    photoUrl: p.photoUrl,
    isInjured: p.isInjured,
    isStarter: p.isStarter,
    isStaff: p.isStaff,
    lineupOrder: p.lineupOrder,
  }));

  return (
    <TeamLineup
      team={{ id: team.id, name: team.name, slug: team.slug, logoUrl: team.logoUrl }}
      players={lineupPlayers}
      isAdmin={isAdmin}
    />
  );
}
