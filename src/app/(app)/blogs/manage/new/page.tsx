import type { Metadata } from "next";

import { AdminGate } from "@/components/admin/admin-gate";
import { NewBlogEditor } from "@/components/blogs/blog-editor";

export const metadata: Metadata = { title: "Create blog or article" };

/** `?kind=ARTICLE` (from "Add article") starts the editor as an article. */
export default async function NewBlogPage({ searchParams }: { searchParams: Promise<{ kind?: string | string[] }> }) {
  const { kind } = await searchParams;
  return (
    <AdminGate message="Only admins can write blogs and articles." backHref="/blogs" backLabel="Back to Blogs & Articles">
      <NewBlogEditor initialKind={kind === "ARTICLE" ? "ARTICLE" : "BLOG"} />
    </AdminGate>
  );
}
