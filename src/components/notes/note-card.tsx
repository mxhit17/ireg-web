"use client";

import Link from "next/link";
import { Building2, Pin } from "lucide-react";

import { NOTE_TINT } from "@/components/notes/note-style";
import { useTogglePin } from "@/hooks/use-notes";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Note } from "@/types/note";

/** One note: title, text preview, linked project, last edit. Click to edit; pin in the corner. */
export function NoteCard({ note: n, onOpen, compact = false }: { note: Note; onOpen: (n: Note) => void; compact?: boolean }) {
  const pin = useTogglePin();
  return (
    <article className={cn("group relative grid gap-2 rounded-2xl border p-4 transition-shadow hover:shadow-md", NOTE_TINT[n.color ?? "default"].card)}>
      <button
        type="button"
        onClick={() => onOpen(n)}
        className="absolute inset-0 cursor-pointer rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
        aria-label={`Edit note${n.title ? ` “${n.title}”` : ""}`}
      />
      <div className="flex items-start gap-2">
        <h3 className={cn("min-w-0 flex-1 font-bold leading-snug break-words", !n.title && "sr-only")}>{n.title ?? "Untitled note"}</h3>
        <button
          type="button"
          onClick={() => pin.mutate(n)}
          aria-pressed={n.isPinned}
          title={n.isPinned ? "Unpin" : "Pin to top"}
          className={cn(
            "relative z-10 -mt-1 -mr-1 ml-auto flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none hover:bg-black/5 focus-visible:ring-[3px] focus-visible:ring-ring/40",
            n.isPinned ? "text-primary" : "text-subtle-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 max-lg:opacity-100",
          )}
        >
          <Pin className={cn("size-4", n.isPinned && "fill-primary/20")} />
          <span className="sr-only">{n.isPinned ? "Unpin note" : "Pin note"}</span>
        </button>
      </div>
      {n.content.trim() && (
        <p className={cn("text-sm leading-relaxed break-words whitespace-pre-line text-slate-700", compact ? "line-clamp-3" : "line-clamp-[8]")}>
          {n.content}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-muted-foreground">
        {n.project && !compact && (
          <Link
            href={`/projects/${n.project.id}`}
            className="relative z-10 inline-flex max-w-full items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 font-semibold text-primary ring-1 ring-black/5 hover:underline"
          >
            <Building2 className="size-3 shrink-0" />
            <span className="truncate">{n.project.name}</span>
          </Link>
        )}
        <span>Edited {timeAgo(n.updatedAt)}</span>
      </div>
    </article>
  );
}
