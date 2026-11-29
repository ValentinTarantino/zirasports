"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type LineupPlayer = {
  id: string;
  name: string;
  position: string | null;
  photoUrl: string | null;
  isInjured: boolean;
  isStarter: boolean;
  isStaff: boolean;
  lineupOrder: number;
};

export type LineupTeam = { id: string; name: string; slug: string; logoUrl: string | null };

const POSITION_SECTIONS = [
  { key: "Arquera", label: "Arqueras" },
  { key: "Defensora", label: "Defensoras" },
  { key: "Mediocampista", label: "Mediocampistas" },
  { key: "Delantera", label: "Delanteras" },
] as const;

const POSITION_OPTIONS: string[] = POSITION_SECTIONS.map((s) => s.key);

type Draft = { name: string; position: string; photoUrl: string; isInjured: boolean; isStarter: boolean; isStaff: boolean; lineupOrder: number };

function toDraft(p: LineupPlayer): Draft {
  return { name: p.name, position: p.position ?? "", photoUrl: p.photoUrl ?? "", isInjured: p.isInjured, isStarter: p.isStarter, isStaff: p.isStaff, lineupOrder: p.lineupOrder };
}

export function TeamLineup({ team, players: initial, isAdmin }: { team: LineupTeam; players: LineupPlayer[]; isAdmin: boolean }) {
  const router = useRouter();
  const [players, setPlayers] = useState<LineupPlayer[]>(initial);
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const roster = players.filter((p) => !p.isStaff).sort((a, b) => a.lineupOrder - b.lineupOrder || a.name.localeCompare(b.name));
  const staff = players.filter((p) => p.isStaff).sort((a, b) => a.name.localeCompare(b.name));
  const groups = POSITION_SECTIONS.map((section) => ({
    ...section,
    players: roster.filter((p) => p.position === section.key),
  }));
  const unassigned = roster.filter((p) => !POSITION_SECTIONS.some((s) => s.key === p.position));

  function openEdit(p: LineupPlayer | null, opts: { isStarter?: boolean; isStaff?: boolean; position?: string } = {}) {
    if (p) {
      setEditing({ id: p.id, draft: toDraft(p) });
      return;
    }
    const isStaff = opts.isStaff ?? false;
    const isStarter = opts.isStarter ?? true;
    const position = opts.position ?? "";
    const order = isStaff ? 0 : roster.length + 1;
    setEditing({ id: null, draft: { name: "", position, photoUrl: "", isInjured: false, isStarter: isStaff ? false : isStarter, isStaff, lineupOrder: order } });
  }

  function closeEdit() {
    setEditing(null);
    setError(null);
  }

  async function save() {
    if (!editing) return;
    setBusy(true);
    setError(null);
    const { id, draft } = editing;
    const payload = {
      ...draft,
      position: draft.position || null,
      photoUrl: draft.isStaff ? null : draft.photoUrl || null,
      isInjured: draft.isStaff ? false : draft.isInjured,
      isStarter: draft.isStaff ? false : draft.isStarter,
    };
    try {
      const res = id
        ? await fetch(`/api/admin/players/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
        : await fetch("/api/admin/players", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, teamId: team.id }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al guardar");
      const saved = data.player as LineupPlayer;
      setPlayers((prev) => (id ? prev.map((p) => (p.id === id ? saved : p)) : [...prev, saved]));
      closeEdit();
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("¿Eliminar este jugador?")) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/players/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al eliminar");
      }
      setPlayers((prev) => prev.filter((p) => p.id !== id));
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setBusy(false);
    }
  }

  async function uploadPhoto(file: File) {
    if (!editing) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/players/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al subir la foto");
      setEditing({ ...editing, draft: { ...editing.draft, photoUrl: data.url } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al subir la foto");
    } finally {
      setUploading(false);
    }
  }

  function renderCard(p: LineupPlayer) {
    const parts = p.name.trim().split(/\s+/).filter(Boolean);
    const firstName = parts[0] ?? p.name;
    const lastName = parts.length > 1 ? parts.slice(1).join(" ").toUpperCase() : firstName.toUpperCase();
    return (
      <div key={p.id} className="relative overflow-hidden rounded-xl border border-violet-900 bg-violet-950">
        <div className="flex flex-col">
          <div className="relative w-full bg-violet-950">
            {p.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.photoUrl} alt={p.name} className="block w-full h-auto object-contain" />
            ) : (
              <div className="flex h-36 w-full items-center justify-center text-sm font-bold uppercase text-zinc-500">{firstName.slice(0, 2)}</div>
            )}
            <div className="absolute bottom-0 left-0 h-px w-full bg-white/10" />
          </div>
          <div className="flex items-end justify-between gap-2 px-3 pb-3 pt-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-violet-100">{firstName}</p>
              <p className="truncate text-lg font-black uppercase leading-tight tracking-wide text-white">{lastName}</p>
              <p className="mt-1 truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-violet-200/80">{p.position || "Sin posición"}</p>
              {p.isInjured && <span className="mt-1.5 inline-block rounded-md bg-red-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-200">Lesionada</span>}
            </div>
            <span className="shrink-0 text-4xl font-black leading-none text-white">{p.lineupOrder > 0 ? p.lineupOrder : "–"}</span>
          </div>
        </div>
        {isAdmin && (
          <div className="mt-3 flex gap-2 px-3 pb-3">
            <button type="button" onClick={() => openEdit(p)} className="flex-1 rounded bg-white/10 px-2 py-1 text-xs font-bold text-white hover:bg-white/20">Editar</button>
            <button type="button" onClick={() => remove(p.id)} disabled={busy} className="rounded bg-red-500/20 px-2 py-1 text-xs font-bold text-red-300 hover:bg-red-500/30">Eliminar</button>
          </div>
        )}
      </div>
    );
  }

  function renderStaffCard(s: LineupPlayer) {
    return (
      <div key={s.id} className="relative rounded-xl border border-violet-900 bg-violet-950 p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-300">Cuerpo técnico</p>
        <p className="mt-1 truncate text-base font-black uppercase tracking-wide text-white">{s.name}</p>
        <p className="mt-0.5 truncate text-xs font-semibold text-violet-200/80">{s.position || "Sin rol"}</p>
        {isAdmin && (
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => openEdit(s)} className="flex-1 rounded bg-white/10 px-2 py-1 text-xs font-bold text-white hover:bg-white/20">Editar</button>
            <button type="button" onClick={() => remove(s.id)} disabled={busy} className="rounded bg-red-500/20 px-2 py-1 text-xs font-bold text-red-300 hover:bg-red-500/30">Eliminar</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-4">
        {team.logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={team.logoUrl} alt={team.name} className="h-14 w-14 object-contain" />
        )}
        <div>
          <h1 className="text-3xl font-black text-zinc-900">{team.name}</h1>
          <p className="text-sm font-medium text-zinc-500">Formación</p>
        </div>
      </div>

      {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">{error}</p>}

      {groups.map((group) => (
        <section key={group.key} className="mb-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-black uppercase tracking-wide text-zinc-900">{group.label}</h2>
            {isAdmin && (
              <button type="button" onClick={() => openEdit(null, { position: group.key })} className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-violet-500">+ Añadir</button>
            )}
          </div>
          {group.players.length === 0 ? (
            <p className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 text-center text-sm text-zinc-500">No hay jugadoras en esta posición.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.players.map(renderCard)}
            </div>
          )}
        </section>
      ))}

      {unassigned.length > 0 && (
        <section className="mb-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-black uppercase tracking-wide text-zinc-900">Sin posición</h2>
            {isAdmin && (
              <button type="button" onClick={() => openEdit(null, { position: "" })} className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-violet-500">+ Añadir</button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {unassigned.map(renderCard)}
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-black text-zinc-900">Cuerpo técnico</h2>
          {isAdmin && (
            <button type="button" onClick={() => openEdit(null, { isStaff: true })} className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-violet-500">+ Añadir cuerpo técnico</button>
          )}
        </div>
        {staff.length === 0 ? (
          <p className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 text-center text-sm text-zinc-500">No hay cuerpo técnico cargado.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {staff.map(renderStaffCard)}
          </div>
        )}
      </section>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-zinc-900 p-6 shadow-xl">
            <h3 className="mb-4 text-xl font-black text-white">
              {editing.id ? "Editar" : "Nuevo"} {editing.draft.isStaff ? "cuerpo técnico" : "jugador"}
            </h3>
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase text-zinc-400">Nombre
                <input value={editing.draft.name} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, name: e.target.value } })} className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white" />
              </label>
              {editing.draft.isStaff ? (
                <label className="block text-xs font-bold uppercase text-zinc-400">Rol
                  <input value={editing.draft.position} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, position: e.target.value } })} placeholder="Ej: Director Técnico" className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white" />
                </label>
              ) : (
                <label className="block text-xs font-bold uppercase text-zinc-400">Posición
                  <select value={editing.draft.position} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, position: e.target.value } })} className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white">
                    <option value="">Sin posición</option>
                    {POSITION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                    {editing.draft.position && !POSITION_OPTIONS.includes(editing.draft.position) && (
                      <option value={editing.draft.position}>{editing.draft.position}</option>
                    )}
                  </select>
                </label>
              )}
              {!editing.draft.isStaff && (
                <div>
                  <span className="block text-xs font-bold uppercase text-zinc-400">Foto del jugador</span>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-700 bg-zinc-800">
                      {editing.draft.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={editing.draft.photoUrl} alt="Vista previa" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-[10px] uppercase text-zinc-500">Sin foto</span>
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="block cursor-pointer rounded-lg bg-zinc-800 px-3 py-2 text-center text-sm font-bold text-white hover:bg-zinc-700">
                        {uploading ? "Subiendo..." : "Subir desde el dispositivo"}
                        <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => { const file = e.target.files?.[0]; if (file) uploadPhoto(file); e.target.value = ""; }} />
                      </label>
                      <input value={editing.draft.photoUrl} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, photoUrl: e.target.value } })} placeholder="O pegá una URL https://..." className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white" />
                    </div>
                  </div>
                </div>
              )}
              <label className="block text-xs font-bold uppercase text-zinc-400">Orden
                <input type="number" value={editing.draft.lineupOrder} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, lineupOrder: Number(e.target.value) } })} className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white" />
              </label>
              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-2 text-sm text-zinc-300">
                  <input type="checkbox" checked={editing.draft.isStaff} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, isStaff: e.target.checked, isStarter: e.target.checked ? false : editing.draft.isStarter } })} className="h-4 w-4" /> Cuerpo técnico
                </label>
                {!editing.draft.isStaff && (
                  <label className="flex items-center gap-2 text-sm text-zinc-300">
                    <input type="checkbox" checked={editing.draft.isInjured} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, isInjured: e.target.checked } })} className="h-4 w-4" /> Lesionado
                  </label>
                )}
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={save} disabled={busy || !editing.draft.name.trim()} className="flex-1 rounded-lg bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-500 disabled:opacity-50">Guardar</button>
              <button type="button" onClick={closeEdit} className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-bold text-zinc-300 hover:bg-zinc-700">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
