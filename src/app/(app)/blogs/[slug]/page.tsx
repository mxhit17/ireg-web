import type { Metadata } from "next";

import { BlogArticle } from "@/components/blogs/blog-article";
import { brandedCard, clip, getBlogForShare, previewPhoto, shareMetadata } from "@/lib/server/share";

type Props = { params: Promise<{ slug: string }> };

/** Link preview: the cover image, title and excerpt. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = await getBlogForShare(decodeURIComponent(slug));
  if (!b) return { title: "Blogs & Articles" };
  const article = b.kind === "ARTICLE";

  const plain = b.body.replace(/<[^>]+>/g, " ").replace(/[#*_>`~[\]()!-]+/g, " ");
  return shareMetadata({
    title: b.title,
    description:
      clip(b.excerpt, 200) ??
      clip(plain, 200) ??
      (article ? `An article${b.sourceName ? ` from ${b.sourceName}` : ""}, shared on IREG.` : "Read this blog on IREG."),
    path: `/blogs/${encodeURIComponent(b.slug || slug)}`,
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

export default async function BlogPage({ params }: Props) {
  const { slug } = await params;
  return <BlogArticle slug={decodeURIComponent(slug)} />;
}
