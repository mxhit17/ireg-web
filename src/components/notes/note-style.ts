import type { NoteColor } from "@/types/note";

/** Card tints, light enough to keep text readable. */
export const NOTE_TINT: Record<NoteColor | "default", { card: string; swatch: string; label: string }> = {
  default: { card: "bg-white border-border", swatch: "bg-white", label: "Default" },
  yellow: { card: "bg-amber-50 border-amber-200", swatch: "bg-amber-200", label: "Yellow" },
  green: { card: "bg-emerald-50 border-emerald-200", swatch: "bg-emerald-200", label: "Green" },
  blue: { card: "bg-sky-50 border-sky-200", swatch: "bg-sky-200", label: "Blue" },
  pink: { card: "bg-rose-50 border-rose-200", swatch: "bg-rose-200", label: "Pink" },
  purple: { card: "bg-violet-50 border-violet-200", swatch: "bg-violet-200", label: "Purple" },
  gray: { card: "bg-slate-100 border-slate-200", swatch: "bg-slate-300", label: "Gray" },
};

export const NOTE_CONTENT_MAX = 20000;
