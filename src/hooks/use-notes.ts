"use client";

import { keepPreviousData, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner";

import { useCurrentUser } from "@/hooks/use-auth";
import { isApiError } from "@/lib/api/errors";
import { createNote, deleteNote, getNotes, type NotesQuery, updateNote } from "@/lib/api/notes";
import type { Note, NoteInput } from "@/types/note";

export const noteKeys = {
  all: ["notes"] as const,
  list: (q: Omit<NotesQuery, "page">) => ["notes", "list", q] as const,
};

const errMsg = (err: unknown, fallback: string) => (isApiError(err) || err instanceof Error ? err.message : fallback);

/** The signed-in user's notes, filtered; pages load on demand. */
export function useNotes(query: Omit<NotesQuery, "page">, enabled = true) {
  const user = useCurrentUser();
  const q = useInfiniteQuery({
    queryKey: noteKeys.list(query),
    queryFn: ({ pageParam }) => getNotes({ ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasNextPage ? last.page + 1 : undefined),
    enabled: enabled && !!user,
    placeholderData: keepPreviousData,
  });
  const items = useMemo(() => (q.data?.pages ?? []).flatMap((p) => p.items), [q.data]);
  return { ...q, items, total: q.data?.pages[0]?.totalItems ?? 0 };
}

/** Every list (My Notes, project cards) refetches after a change. */
function useNoteWrite<V>(fn: (v: V) => Promise<Note | void>, success: string | null, failure: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: noteKeys.all });
      if (success) toast.success(success);
    },
    onError: (err) => toast.error(errMsg(err, failure)),
  });
}

export const useCreateNote = () => useNoteWrite((input: NoteInput) => createNote(input), "Note saved", "Couldn't save the note.");

export const useUpdateNote = () =>
  useNoteWrite(({ id, input }: { id: string; input: NoteInput }) => updateNote(id, input), "Note saved", "Couldn't save the note.");

/** Pin/unpin without a toast. */
export const useTogglePin = () =>
  useNoteWrite((n: Note) => updateNote(n.id, { isPinned: !n.isPinned }), null, "Couldn't update the note.");

export const useDeleteNote = () => useNoteWrite((id: string) => deleteNote(id), "Note deleted", "Couldn't delete the note.");
