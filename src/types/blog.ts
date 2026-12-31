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

/** Blogs and Articles are separate sections of the app (own nav tab, list and URLs). */
export const POST_SECTION: Record<
  BlogKind,
  { path: string; title: string; one: string; many: string; description: string; empty: string; searchPlaceholder: string }
> = {
  BLOG: {
    path: "/blogs",
    title: "Blogs",
    one: "blog",
    many: "blogs",
    description: "News, guides and analysis written by the IREG team.",
    empty: "IREG's blogs will appear here once they're published.",
    searchPlaceholder: "Search blogs — “RERA”, “Gurugram”…",
  },
  ARTICLE: {
    path: "/articles",
    title: "Articles",
    one: "article",
    many: "articles",
    description: "Real estate articles from around the web, each credited and linked to its original source.",
    empty: "Articles from around the web will appear here once they're published.",
    searchPlaceholder: "Search articles — “home loans”, “Noida”…",
  },
};

/** "/blogs/<slug>" or "/articles/<slug>". */
export const postHref = (b: { slug: string; kind?: BlogKind | null }) =>
  `${POST_SECTION[b.kind ?? "BLOG"].path}/${encodeURIComponent(b.slug)}`;

/** The admin editor (shared by both types) starting as this type. */
export const newPostHref = (kind: BlogKind) => (kind === "ARTICLE" ? "/blogs/manage/new?kind=ARTICLE" : "/blogs/manage/new");
