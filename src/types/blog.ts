export type BlogStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

/** BLOG = IREG's own post; ARTICLE = from an online source, credited and linked. */
export type BlogKind = "BLOG" | "ARTICLE";

export const BLOG_KIND_LABEL: Record<BlogKind, string> = { BLOG: "IREG Blog", ARTICLE: "Article" };

export interface BlogAuthor {
  id: string;
  name: string | null;
  profileImageUrl: string | null;
}

/** GET blogs, GET blogs/:slug and admin create/update/publish responses. */
export interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  coverImageUrl: string | null;
  sourceName: string | null;
  sourceUrl: string | null;
  kind: BlogKind;
  /** Public reads don't return it (they're PUBLISHED by definition). */
  status: BlogStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Only on public reads. */
  author: BlogAuthor | null;
}

export interface BlogInput {
  kind: BlogKind;
  title: string;
  excerpt: string;
  body: string;
  sourceName: string;
  sourceUrl: string;
}
