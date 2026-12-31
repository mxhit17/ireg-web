import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { BlogsHome } from "@/components/blogs/blogs-home";
import { POST_SECTION } from "@/types/blog";

export const metadata: Metadata = {
  title: POST_SECTION.BLOG.title,
  description: POST_SECTION.BLOG.description,
};

/** IREG's own blogs. The old combined page's `?type=articles` now lives at /articles. */
export default async function BlogsPage({ searchParams }: { searchParams: Promise<{ type?: string; q?: string }> }) {
  const { type, q } = await searchParams;
  if (type === "articles") redirect(q ? `/articles?q=${encodeURIComponent(q)}` : "/articles");
  return (
    <Suspense>
      <BlogsHome kind="BLOG" />
    </Suspense>
  );
}
