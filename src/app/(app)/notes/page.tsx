import type { Metadata } from "next";

import { NotesHome } from "@/components/notes/notes-home";
import { getProjectForShare } from "@/lib/server/share";

export const metadata: Metadata = { title: "My notes" };

/** Private (signed-in only — the middleware sends visitors to log in). `?project=` narrows to one project. */
export default async function NotesPage({ searchParams }: { searchParams: Promise<{ project?: string | string[] }> }) {
  const { project } = await searchParams;
  const projectId = typeof project === "string" && /^[0-9a-f-]{36}$/i.test(project) ? project : undefined;
  const p = projectId ? await getProjectForShare(projectId) : null;
  return <NotesHome key={projectId ?? "all"} projectId={projectId} projectName={p?.name ?? null} />;
}
