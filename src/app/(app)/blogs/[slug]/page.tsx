import type { Metadata } from "next";

import { PostPage, postMetadata } from "@/lib/server/post-page";

type Props = { params: Promise<{ slug: string }> };

/** An IREG blog. Article slugs (old /blogs/… links) redirect to /articles/…. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return postMetadata((await params).slug, "BLOG");
}

export default async function BlogPage({ params }: Props) {
  return <PostPage slug={(await params).slug} kind="BLOG" />;
}
