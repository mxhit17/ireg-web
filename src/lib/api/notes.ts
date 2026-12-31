import type { Paged } from "@/types/consultation";
import { NOTE_COLORS, type Note, type NoteColor, type NoteInput, type NoteProject } from "@/types/note";

import { api } from "./client";
import { isObj } from "./normalize";

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const num = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
};

function toProject(raw: unknown): NoteProject | null {
  if (!isObj(raw) || !raw.id) return null;
  return {
    id: String(raw.id),
    name: str(raw.name) ?? "Project",
    locality: str(raw.locality),
    city: str(raw.city),
    builderName: str(raw.builder_name),
  };
}

export function toNote(raw: unknown): Note | null {
  if (!isObj(raw) || !raw.id) return null;
  const project = toProject(raw.project);
  return {
    id: String(raw.id),
    title: str(raw.title),
    content: typeof raw.content === "string" ? raw.content : "",
    isPinned: raw.is_pinned === true,
    color: NOTE_COLORS.includes(raw.color as NoteColor) ? (raw.color as NoteColor) : null,
    projectId: project ? project.id : null,
    project,
    createdAt: String(raw.created_at ?? ""),
    updatedAt: String(raw.updated_at ?? raw.created_at ?? ""),
  };
}

const one = (body: unknown) => {
  const n = toNote(isObj(body) && isObj(body.data) ? body.data : body);
  if (!n) throw new Error("Couldn't read the note.");
  return n;
};

const toBody = (i: NoteInput) => ({
  title: i.title,
  content: i.content,
  project_id: i.projectId,
  is_pinned: i.isPinned,
  color: i.color,
});

export interface NotesQuery {
  q?: string;
  projectId?: string;
  scope?: "all" | "project" | "general";
  pinned?: boolean;
  page?: number;
  limit?: number;
}

/** GET notes — pinned first, then most recently edited; paginated `{ data, meta }`. */
export async function getNotes({ q, projectId, scope = "all", pinned, page = 1, limit = 30 }: NotesQuery = {}): Promise<Paged<Note>> {
  const body = await api.get<unknown>("notes", {
    query: { q: q?.trim() || undefined, project_id: projectId, scope, pinned, page, limit },
  });
  const b = isObj(body) ? body : {};
  const meta = isObj(b.meta) ? b.meta : {};
  const items = (Array.isArray(b.data) ? b.data : []).map(toNote).filter((n): n is Note => !!n);
  return {
    items,
    page: num(meta.page) || page,
    totalItems: num(meta.totalItems ?? items.length),
    totalPages: num(meta.totalPages) || 1,
    hasNextPage: meta.hasNextPage === true,
  };
}

export const createNote = async (input: NoteInput) => one(await api.post<unknown>("notes", toBody(input)));
export const updateNote = async (id: string, input: NoteInput) => one(await api.patch<unknown>(`notes/${id}`, toBody(input)));
export const deleteNote = async (id: string) => {
  await api.delete<unknown>(`notes/${id}`);
};
