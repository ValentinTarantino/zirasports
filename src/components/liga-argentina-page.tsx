"use client";

import Image from "next/image";
import Link from "next/link";
import { LigaArgentinaAdminForm } from "./liga-argentina-admin-form";
import type { LigaArgentinaAdminFormProps } from "./liga-argentina-admin-form";

const todosEquipos = [
  { nombre: "Boca Juniors", espnId: 5 },
  { nombre: "River Plate", espnId: 16 },
  { nombre: "Racing Club", espnId: 15 },
  { nombre: "Independiente", espnId: 11 },
  { nombre: "San Lorenzo", espnId: 18 },
  { nombre: "Huracán", espnId: 10 },
  { nombre: "Gimnasia LP", espnId: 9 },
  { nombre: "Rosario Central", espnId: 17 },
  { nombre: "Newell's Old Boys", espnId: 14 },
  { nombre: "Banfield", espnId: 235 },
  { nombre: "Lanús", espnId: 12 },
  { nombre: "Ferro", espnId: 9743 },
  { nombre: "Platense", espnId: 7764 },
  { nombre: "Belgrano", espnId: 13, localLogo: "/belgrano.png" },
  { nombre: "Talleres", espnId: null, localLogo: "/talleres.webp" },
  { nombre: "Defensores de Belgrano", espnId: null, localLogo: "/Defensores de Belgrano.png" },
  { nombre: "SAT", espnId: null, localLogo: "/SAT.png" },
  { nombre: "UAI Urquiza", espnId: null, localLogo: "/uai urquiza.jpg" },
  { nombre: "Unión", espnId: 20 },
  { nombre: "Aldosivi", espnId: 19 },
  { nombre: "Sarmiento", espnId: null, localLogo: "/sarmientos.webp" },
  { nombre: "Vélez", espnId: 7 },
  { nombre: "Estrella", espnId: null, localLogo: "/estrella del sur.png" },
  { nombre: "Argentino de Quilmes", espnId: 2741 },
  { nombre: "Camioneros", espnId: null, localLogo: "/camioneros.jpg" },
  { nombre: "Deportivo Español", espnId: null, localLogo: "/deportivo-español.png" },
  { nombre: "Morón", espnId: 10154 },
  { nombre: "Villa San Carlos", espnId: null, localLogo: "/Villa San Carlos.jpg" },
];

type Equipo = { nombre: string; espnId: number | null; localLogo?: string };

const ESPN_CDN = "https://a.espncdn.com/i/teamlogos/soccer/500";

function getLogoUrl(equipo: Equipo): string | null {
  if (equipo.espnId) {
    return `${ESPN_CDN}/${equipo.espnId}.png`;
  }
  if (equipo.localLogo) {
    return equipo.localLogo;
  }
  return null;
}

function TeamLogo({ equipo, teamSlug, isSelected }: { equipo: Equipo; teamSlug?: string; isSelected: boolean }) {
  const logoUrl = getLogoUrl(equipo);
  const href = teamSlug ? (isSelected ? "/liga-argentina" : `/liga-argentina?equipo=${teamSlug}`) : "#";

  return (
    <Link
      href={href}
      aria-pressed={isSelected}
      className={`group relative flex-shrink-0 w-8 h-8 transition-transform duration-200 sm:w-9 sm:h-9 ${isSelected ? "scale-110" : "group-hover:scale-110"}`}
      title={equipo.nombre}
    >
      <div className={`relative h-full w-full overflow-hidden rounded transition-shadow ${isSelected ? "bg-white/10 ring-2 ring-violet-400" : "bg-white/5"}`}>
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt={equipo.nombre}
            width={32}
            height={32}
            className="object-contain p-0.5 transition-opacity duration-200"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-800/30 to-indigo-800/30">
            <span className="text-[5px] font-medium uppercase tracking-wider text-zinc-500">{equipo.nombre.slice(0, 3)}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

export type LigaArgentinaPageProps = LigaArgentinaAdminFormProps & {
  selectedTeamSlug?: string;
};

export function LigaArgentinaPage({ categories, teams, selectedTeamSlug }: LigaArgentinaPageProps) {
  const slugByName = new Map(teams.map((team) => [team.name, team.slug]));
  const selectedTeam = teams.find((team) => team.slug === selectedTeamSlug);

  return (
    <>
      <section className="bg-transparent py-2 sm:py-3">
        <div className="mx-auto w-full max-w-7xl px-4">
          <nav aria-label="Equipos de la Liga Argentina">
            <ul className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2" role="list">
              {todosEquipos.map((equipo) => {
                const teamSlug = slugByName.get(equipo.nombre);
                const isSelected = teamSlug !== undefined && teamSlug === selectedTeamSlug;
                return (
                  <li key={equipo.nombre}>
                    <TeamLogo equipo={equipo} teamSlug={teamSlug} isSelected={isSelected} />
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </section>
      {selectedTeam && (
        <div className="mx-auto w-full max-w-7xl px-4 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-3">
            <p className="text-sm text-zinc-300">
              Filtrando noticias de <span className="font-bold text-white">{selectedTeam.name}</span>
            </p>
            <div className="flex gap-2">
              <Link href={`/equipo/${selectedTeam.slug}`} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-500">
                Ver formación
              </Link>
              <Link href="/liga-argentina" className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-bold text-zinc-300 hover:bg-zinc-700">
                Quitar filtro
              </Link>
            </div>
          </div>
        </div>
      )}
      <LigaArgentinaAdminForm categories={categories} teams={teams} />
    </>
  );
}
