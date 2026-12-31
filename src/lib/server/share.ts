import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import type { Metadata } from "next";

import { toBlog } from "@/lib/api/blogs";
import { toTopic } from "@/lib/api/knowledge";
import { isObj } from "@/lib/api/normalize";
import { toProjectSummary } from "@/lib/api/projects";

/**
 * Link previews (WhatsApp, Telegram, LinkedIn, X, iMessage, Slack…): these crawlers read
 * Open Graph tags from the page HTML and don't run our client-side data fetching, so the
 * pages that get shared build their tags here, on the server, straight from the backend.
 */

/** Same default as next.config.ts. */
const API_URL = (process.env.IREG_API_URL ?? "https://ireg-v2-backend-production-c4d35e40.up.railway.app/api").replace(/\/+$/, "");

export const SITE_NAME = "IREG";
export const SITE_DESCRIPTION =
  "One stop property discussion platform for clients, investor, brokers and builders. Discover, discuss and rate real estate projects across Delhi NCR.";

/**
 * Absolute origin for og:url / og:image. Set NEXT_PUBLIC_SITE_URL in production (e.g.
 * https://ireg.in); without it we use the host the request came in on.
 */
export async function getSiteUrl(): Promise<URL> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL;
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === "http:" && !/^(localhost|127\.)/.test(url.hostname)) url.protocol = "https:";
      return url;
    } catch {
      /* fall through */
    }
  }
  const h = await headers();
  const host = h.get("x-forwarded-host")?.split(",")[0]?.trim() || h.get("host") || "localhost:3000";
  // Always https outside local dev: WhatsApp ignores http:// preview images, and some proxies
  // report the internal hop as "http".
  const local = /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(host);
  return new URL(`${local ? "http" : "https"}://${host}`);
}

/** Public backend GET for metadata: cached for 5 minutes, gives up after 4 s (a preview must never hang). */
async function fetchPublic(path: string): Promise<unknown> {
  try {
    const res = await fetch(`${API_URL}/${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

const unwrap = (body: unknown): unknown =>
  isObj(body) && isObj(body.data) ? body.data : isObj(body) && isObj(body.blog) ? body.blog : body;

export const getProjectForShare = cache(async (id: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const raw = unwrap(await fetchPublic(`projects/${id}`));
  const project = toProjectSummary(raw);
  if (!project) return null;
  return { ...project, description: isObj(raw) && typeof raw.description === "string" ? raw.description : null };
});

/** The public endpoint only returns published blogs. */
export const getBlogForShare = cache(async (slug: string) =>
  toBlog(unwrap(await fetchPublic(`blogs/${encodeURIComponent(slug)}`))),
);

export const getTopicForShare = cache(async (slug: string) =>
  toTopic(unwrap(await fetchPublic(`knowledge/topics/${encodeURIComponent(slug)}`))),
);

/**
 * A photo sized for link cards: Cloudinary resizes/crops it to 1200×630 JPEG (what WhatsApp,
 * Facebook and LinkedIn expect — WebP or very large files are often skipped).
 */
export function previewPhoto(url: string | null | undefined): string | null {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  const m = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/i);
  if (!m) return url;
  // q_auto:eco keeps a 1200×630 photo around 60–150 KB — well inside WhatsApp's limit.
  return `${m[1]}c_fill,g_auto,w_1200,h_630,q_auto:eco,f_jpg/${m[2]}`;
}

/** Our branded 1200×630 card (src/app/api/og/route.tsx) for pages without a photo. */
export function brandedCard(title: string, subtitle?: string | null, kind?: string) {
  const sp = new URLSearchParams({ title: title.slice(0, 140) });
  if (subtitle) sp.set("subtitle", subtitle.slice(0, 160));
  if (kind) sp.set("kind", kind);
  return `/api/og?${sp.toString()}`;
}

/** "Lorem ipsum dolor…" at a word boundary. */
export function clip(text: string | null | undefined, max = 200): string | null {
  const t = text?.replace(/\s+/g, " ").trim();
  if (!t) return null;
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max * 0.6))}…`;
}

/**
 * Title, description, canonical URL and the full Open Graph + Twitter card set. Open Graph
 * isn't merged with the layout's, so every shared page passes everything.
 */
export function shareMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  type = "website",
  publishedTime,
}: {
  title: string;
  description: string;
  path: string;
  image: string;
  imageAlt: string;
  type?: "website" | "article";
  publishedTime?: string | null;
}): Metadata {
  const type_ = image.startsWith("/api/og") ? "image/png" : "image/jpeg";
  const images = [{ url: image, width: 1200, height: 630, alt: imageAlt, type: type_ }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_IN",
      url: path,
      title,
      description,
      images,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
