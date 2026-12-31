export const NOTE_COLORS = ["yellow", "green", "blue", "pink", "purple", "gray"] as const;
export type NoteColor = (typeof NOTE_COLORS)[number];

/** The project a note is about (null for general notes, or if the project was removed). */
export interface NoteProject {
  id: string;
  name: string;
  locality: string | null;
  city: string | null;
  builderName: string | null;
}

/** GET notes — the signed-in user's private notes. */
export interface Note {
  id: string;
  title: string | null;
  content: string;
  isPinned: boolean;
  color: NoteColor | null;
  projectId: string | null;
  project: NoteProject | null;
  createdAt: string;
  updatedAt: string;
}

/** Body for POST/PATCH notes. `null` clears title, project or colour. */
export interface NoteInput {
  title?: string | null;
  content?: string;
  projectId?: string | null;
  isPinned?: boolean;
  color?: NoteColor | null;
}

export type NoteScope = "all" | "project" | "general" | "pinned";
