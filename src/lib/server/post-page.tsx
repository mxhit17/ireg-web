import "server-only";

import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { BlogArticle } from "@/components/blogs/blog-article";
import { brandedCard, clip, getBlogForShare, previewPhoto, shareMetadata } from "@/lib/server/share";
import { POST_SECTION, postHref, type BlogKind } from "@/types/blog";

/**
 * Shared by /blogs/[slug] and /articles/[slug]: link-preview tags for the post, and the page
 * itself — which first sends a post opened under the wrong section (an old /blogs/… link to an
 * article, say) to its proper address, on the server, so crawlers see the right URL too.
 */
export async function postMetadata(rawSlug: string, kind: BlogKind): Promise<Metadata> {
  const slug = decodeURIComponent(rawSlug);
  const b = await getBlogForShare(slug);
  if (!b) return { title: POST_SECTION[kind].title };
  const article = b.kind === "ARTICLE";

  const plain = b.body.replace(/<[^>]+>/g, " ").replace(/[#*_>`~[\]()!-]+/g, " ");
  return shareMetadata({
    title: b.title,
    description:
      clip(b.excerpt, 200) ??
      clip(plain, 200) ??
      (article ? `An article${b.sourceName ? ` from ${b.sourceName}` : ""}, shared on IREG.` : "Read this blog on IREG."),
    path: postHref({ slug: b.slug || slug, kind: b.kind }),
    image:
      previewPhoto(b.coverImageUrl) ??
      brandedCard(
        b.title,
        article ? (b.sourceName ? `Source: ${b.sourceName}` : null) : b.author?.name ? `By ${b.author.name}` : null,
        article ? "Article" : "IREG Blog",
      ),
    imageAlt: b.title,
    type: "article",
    publishedTime: b.publishedAt,
  });
}

export async function PostPage({ slug: rawSlug, kind }: { slug: string; kind: BlogKind }) {
  const slug = decodeURIComponent(rawSlug);
  const b = await getBlogForShare(slug);
  if (b && b.kind !== kind) redirect(postHref(b));
  return <BlogArticle slug={slug} kind={kind} />;
}
