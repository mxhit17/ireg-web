import type { Metadata } from "next";

import { BlogArticle } from "@/components/blogs/blog-article";
import { brandedCard, clip, getBlogForShare, previewPhoto, shareMetadata } from "@/lib/server/share";

type Props = { params: Promise<{ slug: string }> };

/** Link preview: the cover image, title and excerpt. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = await getBlogForShare(decodeURIComponent(slug));
  if (!b) return { title: "Blogs" };

  const plain = b.body.replace(/<[^>]+>/g, " ").replace(/[#*_>`~[\]()!-]+/g, " ");
  return shareMetadata({
    title: b.title,
    description: clip(b.excerpt, 200) ?? clip(plain, 200) ?? "Read this article on IREG.",
    path: `/blogs/${encodeURIComponent(b.slug || slug)}`,
    image: previewPhoto(b.coverImageUrl) ?? brandedCard(b.title, b.author?.name ? `By ${b.author.name}` : null, "Blog"),
    imageAlt: b.title,
    type: "article",
    publishedTime: b.publishedAt,
  });
}

export default async function BlogPage({ params }: Props) {
  const { slug } = await params;
  return <BlogArticle slug={decodeURIComponent(slug)} />;
}
