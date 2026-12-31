import type { Metadata } from "next";

import { PostPage, postMetadata } from "@/lib/server/post-page";

type Props = { params: Promise<{ slug: string }> };

/** An article from an online source. Blog slugs redirect to /blogs/…. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return postMetadata((await params).slug, "ARTICLE");
}

export default async function ArticlePage({ params }: Props) {
  return <PostPage slug={(await params).slug} kind="ARTICLE" />;
}
