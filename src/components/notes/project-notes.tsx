"use client";

import Link from "next/link";
import { useState } from "react";
import { Lock, NotebookPen, Plus } from "lucide-react";

import { NoteCard } from "@/components/notes/note-card";
import { NoteEditor } from "@/components/notes/note-editor";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser, useRequireLogin } from "@/hooks/use-auth";
import { useNotes } from "@/hooks/use-notes";
import type { Note } from "@/types/note";
import type { ProjectSummary } from "@/types/project";

const SHOWN = 3;

/** Project page sidebar: your private notes about this project, with quick add. */
export function ProjectNotes({ project: p }: { project: ProjectSummary }) {
  const user = useCurrentUser();
  const requireLogin = useRequireLogin();
  const notes = useNotes({ projectId: p.id, limit: SHOWN }, !!user);
  const [editing, setEditing] = useState<Note | null>(null);
  const [creating, setCreating] = useState(false);
  const project = { id: p.id, name: p.name, locality: p.locality, city: p.city, builderName: p.builderName };

  return (
    <Card className="grid gap-3 p-5 text-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-subtle-foreground uppercase">
          <NotebookPen className="size-3.5" /> My notes
        </p>
        <button
          type="button"
          onClick={() => requireLogin("Log in to keep notes") && setCreating(true)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-xs font-semibold text-primary outline-none hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
          <Plus className="size-3.5" /> Add note
        </button>
      </div>

      {!user ? (
        <p className="flex items-start gap-2 text-muted-foreground">
          <Lock className="mt-0.5 size-3.5 shrink-0" /> Log in to keep private notes about this project — prices quoted,
          questions to ask, site-visit impressions.
        </p>
      ) : notes.isPending ? (
        <Skeleton className="h-20 rounded-xl" />
      ) : notes.items.length === 0 ? (
        <p className="text-muted-foreground">Only you can see your notes. Add one to remember what matters about this project.</p>
      ) : (
        <>
          <ul className="grid gap-2">
            {notes.items.map((n) => (
              <li key={n.id}>
                <NoteCard note={n} onOpen={setEditing} compact />
              </li>
            ))}
          </ul>
          {notes.total > SHOWN && (
            <Link href={`/notes?project=${p.id}`} className="text-xs font-semibold text-primary hover:underline">
              See all {notes.total} notes
            </Link>
          )}
        </>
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
        project={project}
      />
    </Card>
  );
}
