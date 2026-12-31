"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, Loader2, NotebookPen, Plus, Search, X } from "lucide-react";

import { NoteCard } from "@/components/notes/note-card";
import { NoteEditor } from "@/components/notes/note-editor";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useNotes } from "@/hooks/use-notes";
import { isApiError } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import type { Note, NoteScope } from "@/types/note";

const FILTERS: { value: NoteScope; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pinned", label: "Pinned" },
  { value: "project", label: "Project notes" },
  { value: "general", label: "Other notes" },
];

/**
 * My Notes: every private note the user keeps — about projects or anything else. Search,
 * filters, pinned first. `projectId` (from `?project=`) narrows to one project's notes.
 */
export function NotesHome({ projectId, projectName }: { projectId?: string; projectName?: string | null }) {
  const [scope, setScope] = useState<NoteScope>("all");
  const [search, setSearch] = useState("");
  const q = useDebouncedValue(search.trim(), 250);
  const [editing, setEditing] = useState<Note | null>(null);
  const [creating, setCreating] = useState(false);

  const notes = useNotes({
    q: q || undefined,
    projectId,
    scope: projectId ? "all" : scope === "pinned" ? "all" : scope,
    pinned: scope === "pinned" ? true : undefined,
  });
  const filtered = !!q || scope !== "all";

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-[1.75rem]">My notes</h1>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {projectId
              ? `Your notes about ${projectName ?? "this project"}. `
              : "Private notes about projects or anything else — only you can see them. "}
            {projectId && (
              <Link href="/notes" className="font-semibold text-primary hover:underline">
                See all notes
              </Link>
            )}
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus /> New note
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!projectId && (
          <div role="group" aria-label="Show" className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={scope === f.value}
                onClick={() => setScope(f.value)}
                className={cn(
                  "h-9 cursor-pointer rounded-full border px-3.5 text-sm font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                  scope === f.value ? "border-primary bg-primary text-white" : "border-border bg-white text-slate-600 hover:bg-secondary",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
        <div className="relative ml-auto w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground" aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes"
            aria-label="Search notes"
            className="h-10 w-full rounded-xl border border-border bg-white pr-9 pl-9 text-sm outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-subtle-foreground hover:bg-secondary"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {notes.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : notes.isError ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <AlertCircle className="size-7 text-destructive" />
          <p className="text-sm text-muted-foreground">{isApiError(notes.error) ? notes.error.message : "Couldn't load your notes."}</p>
          <Button variant="outline" onClick={() => notes.refetch()}>
            Try again
          </Button>
        </Card>
      ) : notes.items.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
          <NotebookPen className="size-8 text-subtle-foreground" />
          <p className="text-lg font-bold">{filtered ? "No notes match" : "No notes yet"}</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {filtered
              ? "Try another filter or search."
              : "Jot down prices you were quoted, questions for the builder or site-visit impressions — or anything else."}
          </p>
          {!filtered && (
            <Button onClick={() => setCreating(true)} className="mt-1">
              <Plus /> Write your first note
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid gap-4">
          <p className="text-sm text-muted-foreground">
            {notes.total} note{notes.total === 1 ? "" : "s"}
          </p>
          {/* Columns keep cards of different heights tidy, like a notes board. */}
          <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4 [&>li]:break-inside-avoid">
            {notes.items.map((n) => (
              <li key={n.id}>
                <NoteCard note={n} onOpen={setEditing} />
              </li>
            ))}
          </ul>
          {notes.hasNextPage && (
            <Button variant="outline" onClick={() => notes.fetchNextPage()} disabled={notes.isFetchingNextPage} className="mx-auto">
              {notes.isFetchingNextPage && <Loader2 className="animate-spin" />}
              Load more
            </Button>
          )}
        </div>
      )}

      <NoteEditor
        open={creating || !!editing}
        onOpenChange={(o) => {
          if (!o) {
            setCreating(false);
            setEditing(null);
          }
        }}
        note={editing}
        project={projectId ? { id: projectId, name: projectName ?? "This project", locality: null, city: null, builderName: null } : null}
      />
    </div>
  );
}
