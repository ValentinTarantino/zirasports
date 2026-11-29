"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { UserRole } from "@prisma/client";

const adminRoles: UserRole[] = [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.EDITOR];

type CategoryOption = { id: string; name: string; slug: string };
type TeamOption = { id: string; name: string; slug: string; liga: string; division: string };

export type LigaArgentinaAdminFormProps = {
  categories: CategoryOption[];
  teams: TeamOption[];
};

export function LigaArgentinaAdminForm({ categories, teams }: LigaArgentinaAdminFormProps) {
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = status === "authenticated" && session?.user?.role && adminRoles.includes(session.user.role as UserRole);

  if (!isAdmin) return null;

  const sortedTeams = [...teams].sort((a, b) => a.name.localeCompare(b.name));

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/posts/create", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Error al crear la noticia");
      }

      setIsOpen(false);
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-4 z-50 rounded-lg bg-violet-950 px-4 py-2 text-sm font-bold text-white shadow-lg hover:bg-violet-900 transition-colors"
      >
        + Crear noticia
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black text-black">Nueva noticia - Liga Argentina</h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-zinc-500 hover:text-zinc-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(new FormData(e.currentTarget)); }} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-black mb-1">Título</label>
                <input
                  name="title"
                  required
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-black mb-1">Slug</label>
                <input
                  name="slug"
                  required
                  placeholder="titulo-de-la-noticia"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-black mb-1">Categoría</label>
                <select
                  name="categoryId"
                  required
                  className="w-full appearance-auto rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                >
                  <option value="">Seleccionar...</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-black mb-1">Equipo (opcional)</label>
                <select
                  name="teamId"
                  className="w-full appearance-auto rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                >
                  <option value="">Sin equipo específico</option>
                  {sortedTeams.map((team) => (
                    <option key={team.id} value={team.id}>{team.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-black mb-1">Resumen</label>
                <textarea
                  name="excerpt"
                  rows={4}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 rounded-lg border border-zinc-300 bg-white px-5 py-3 font-bold text-black hover:bg-zinc-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 rounded-lg bg-violet-950 px-5 py-3 font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-violet-900"
                >
                  {isSubmitting ? "Guardando..." : "Guardar borrador"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}