"use client";

import { useEffect, useRef, useState } from "react";
import { Building2, Check, Loader2, MapPin, Pin, PinOff, Search, Trash2, X } from "lucide-react";

import { NOTE_CONTENT_MAX, NOTE_TINT } from "@/components/notes/note-style";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useCreateNote, useDeleteNote, useUpdateNote } from "@/hooks/use-notes";
import { useProjectSuggestions } from "@/hooks/use-projects";
import { cn } from "@/lib/utils";
import { NOTE_COLORS, type Note, type NoteColor, type NoteProject } from "@/types/note";

const where = (p: Pick<NoteProject, "locality" | "city">) => [p.locality, p.city].filter(Boolean).join(", ");

/**
 * Create or edit a note in a dialog: title, text, colour, pin, and an optional project it's
 * about (searched as you type). `note` absent → new note, optionally pre-linked to `project`.
 */
export function NoteEditor({
  open,
  onOpenChange,
  note,
  project: presetProject,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  note?: Note | null;
  project?: NoteProject | null;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="note-editor-title"
      onCancel={(e) => {
        e.preventDefault();
        onOpenChange(false);
      }}
      onClick={(e) => {
        if (e.target === ref.current) onOpenChange(false);
      }}
      className="m-auto w-[calc(100%-1.5rem)] max-w-xl rounded-2xl border border-border bg-white p-0 text-foreground shadow-2xl backdrop:bg-slate-900/45"
    >
      {/* Remount per open so the form starts from the note each time. */}
      {open && <EditorBody note={note ?? null} presetProject={presetProject ?? null} onClose={() => onOpenChange(false)} />}
    </dialog>
  );
}

function EditorBody({ note, presetProject, onClose }: { note: Note | null; presetProject: NoteProject | null; onClose: () => void }) {
  const create = useCreateNote();
  const update = useUpdateNote();
  const del = useDeleteNote();
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [color, setColor] = useState<NoteColor | null>(note?.color ?? null);
  const [pinned, setPinned] = useState(note?.isPinned ?? false);
  const [project, setProject] = useState<NoteProject | null>(note ? note.project : presetProject);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const busy = create.isPending || update.isPending || del.isPending;

  function save() {
    if (!title.trim() && !content.trim()) return setError("Write something or add a title.");
    if (content.length > NOTE_CONTENT_MAX) return setError(`Keep it under ${NOTE_CONTENT_MAX.toLocaleString("en-IN")} characters.`);
    const input = { title: title.trim() || null, content, color, isPinned: pinned, projectId: project?.id ?? null };
    if (note) update.mutate({ id: note.id, input }, { onSuccess: onClose });
    else create.mutate(input, { onSuccess: onClose });
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      onKeyDown={(e) => {
        // ⌘/Ctrl + Enter saves from anywhere in the form.
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          save();
        }
      }}
      className={cn("grid gap-4 p-5 sm:p-6", color ? NOTE_TINT[color].card.split(" ")[0] : "")}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="note-editor-title" className="text-lg font-bold">
          {note ? "Edit note" : "New note"}
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPinned((p) => !p)}
            aria-pressed={pinned}
            title={pinned ? "Unpin" : "Pin to top"}
            className={cn(
              "flex size-9 cursor-pointer items-center justify-center rounded-full outline-none hover:bg-black/5 focus-visible:ring-[3px] focus-visible:ring-ring/40",
              pinned ? "text-primary" : "text-muted-foreground",
            )}
          >
            {pinned ? <Pin className="size-[18px] fill-primary/20" /> : <PinOff className="size-[18px]" />}
            <span className="sr-only">{pinned ? "Pinned" : "Pin to top"}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-black/5 focus-visible:ring-[3px] focus-visible:ring-ring/40"
          >
            <X className="size-[18px]" />
          </button>
        </div>
      </div>

      <input
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          setError(null);
        }}
        maxLength={200}
        placeholder="Title"
        aria-label="Title"
        autoFocus={!note}
        className="w-full bg-transparent text-xl font-bold outline-none placeholder:text-subtle-foreground"
      />
      <textarea
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          setError(null);
        }}
        rows={8}
        placeholder="Write your note… prices you were quoted, questions for the builder, site-visit impressions."
        aria-label="Note"
        className="min-h-40 w-full resize-y bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-subtle-foreground"
      />

      <ProjectPicker value={project} onChange={setProject} />

      <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Colour">
        {[null, ...NOTE_COLORS].map((c) => {
          const tint = NOTE_TINT[c ?? "default"];
          const selected = color === c;
          return (
            <button
              key={c ?? "default"}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={tint.label}
              title={tint.label}
              onClick={() => setColor(c)}
              className={cn(
                "flex size-7 cursor-pointer items-center justify-center rounded-full border outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                tint.swatch,
                selected ? "border-foreground" : "border-black/10",
              )}
            >
              {selected && <Check className="size-3.5" />}
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-[13px] font-medium text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-black/10 pt-4">
        {note &&
          (confirmDelete ? (
            <span className="flex items-center gap-2 text-sm">
              <span className="font-medium text-destructive">Delete this note?</span>
              <Button type="button" size="sm" variant="destructive" disabled={busy} onClick={() => del.mutate(note.id, { onSuccess: onClose })}>
                {del.isPending && <Loader2 className="animate-spin" />}
                Delete
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                Keep
              </Button>
            </span>
          ) : (
            <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setConfirmDelete(true)}>
              <Trash2 /> Delete
            </Button>
          ))}
        <div className="ml-auto flex gap-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {(create.isPending || update.isPending) && <Loader2 className="animate-spin" />}
            Save
          </Button>
        </div>
      </div>
    </form>
  );
}

/** "About a project (optional)": the linked project as a chip, or a search box to pick one. */
function ProjectPicker({ value, onChange }: { value: NoteProject | null; onChange: (p: NoteProject | null) => void }) {
  const [q, setQ] = useState("");
  const term = useDebouncedValue(q.trim(), 200);
  const suggestions = useProjectSuggestions(term, term.length > 0);
  const items = term ? (suggestions.data ?? []) : [];

  if (value) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white/70 px-3 py-2 text-sm">
        <Building2 className="size-4 shrink-0 text-primary" />
        <span className="min-w-0 flex-1 truncate">
          <span className="font-semibold">{value.name}</span>
          {where(value) && <span className="text-muted-foreground"> · {where(value)}</span>}
        </span>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="cursor-pointer rounded-md px-1.5 py-0.5 text-xs font-semibold text-muted-foreground hover:bg-black/5 hover:text-foreground"
        >
          Remove
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Link to a project (optional)"
        aria-label="Link to a project"
        className="h-10 w-full rounded-xl border border-black/10 bg-white/70 pr-3 pl-9 text-sm outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15"
      />
      {term && (
        <ul className="absolute inset-x-0 top-full z-10 mt-1 max-h-56 overflow-y-auto rounded-xl border border-border bg-white py-1 shadow-lg">
          {suggestions.isFetching && items.length === 0 ? (
            <li className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" /> Searching…
            </li>
          ) : items.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted-foreground">No projects match “{term}”.</li>
          ) : (
            items.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange({ id: s.id, name: s.name, locality: s.locality, city: s.city, builderName: s.builderName });
                    setQ("");
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm hover:bg-secondary"
                >
                  <MapPin className="size-3.5 shrink-0 text-primary" />
                  <span className="min-w-0 truncate">
                    <span className="font-semibold">{s.name}</span>
                    {where(s) && <span className="text-muted-foreground"> · {where(s)}</span>}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
