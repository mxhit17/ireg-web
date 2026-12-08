"use client";

import { useState } from "react";
import { ExternalLink, Globe, Newspaper } from "lucide-react";

import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BLOG_KIND_LABEL, type BlogKind } from "@/types/blog";

/** Cover photo with a branded placeholder when there's no image (or it fails to load). */
export function BlogCover({ src, alt = "", className }: { src: string | null; alt?: string; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const show = !!src && failed !== src;
  return (
    <div className={cn("relative overflow-hidden bg-gradient-to-br from-sky-100 via-sky-50 to-slate-100", className)}>
      {show ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
          onError={() => setFailed(src)}
        />
      ) : (
        <Newspaper className="absolute top-1/2 left-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-sky-300" strokeWidth={1.5} aria-hidden />
      )}
    </div>
  );
}

/** Blank line = new paragraph; single line breaks are kept. */
export function BlogBody({ text, className }: { text: string; className?: string }) {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <div className={cn("grid gap-4 text-[15px] leading-7 text-slate-700 sm:text-base sm:leading-[1.8]", className)}>
      {paragraphs.map((p, i) => (
        <p key={i} className="break-words whitespace-pre-line">
          {p}
        </p>
      ))}
    </div>
  );
}

/** "Source : NDTV" — a link when the blog has a source URL. */
export function BlogSource({ name, url: rawUrl }: { name: string | null; url: string | null }) {
  const url = rawUrl && /^https?:\/\//i.test(rawUrl) ? rawUrl : null; // only ever link out to http(s)
  if (!name && !url) return null;
  const label = name ?? hostOf(url!);
  return (
    <span className="min-w-0 truncate">
      Source:{" "}
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="font-semibold text-primary hover:underline"
        >
          {label}
          <ExternalLink className="ml-0.5 inline size-3 align-[-1px]" aria-hidden />
        </a>
      ) : (
        <span className="font-semibold text-slate-600">{label}</span>
      )}
    </span>
  );
}

/** "IREG Blog" / "Article" pill. */
export function BlogKindBadge({ kind, className }: { kind: BlogKind; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase",
        kind === "ARTICLE" ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200 ring-inset" : "bg-primary-soft text-accent-foreground",
        className,
      )}
    >
      {kind === "ARTICLE" ? <Globe className="size-3" aria-hidden /> : <Newspaper className="size-3" aria-hidden />}
      {BLOG_KIND_LABEL[kind]}
    </span>
  );
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * Figma "blog-view": title, cover, "Source · date" row, body. Shared by the article page and the
 * admin editor's preview.
 */
export function BlogArticleContent({
  kind = "BLOG",
  title,
  coverUrl,
  sourceName,
  sourceUrl,
  date,
  dateLabel = "Published",
  body,
  excerpt,
  as: Heading = "h1",
  actions,
}: {
  kind?: BlogKind;
  title: string;
  coverUrl: string | null;
  sourceName: string | null;
  sourceUrl: string | null;
  date: string | null;
  dateLabel?: string;
  body: string;
  excerpt?: string | null;
  as?: "h1" | "h2";
  /** e.g. share button, placed next to the title. */
  actions?: React.ReactNode;
}) {
  const when = formatDate(date);
  const originalUrl = sourceUrl && /^https?:\/\//i.test(sourceUrl) ? sourceUrl : null;
  return (
    <article className="grid gap-4">
      <BlogKindBadge kind={kind} />
      <header className="-mt-1 flex items-start justify-between gap-3">
        <Heading className="text-2xl leading-tight font-bold tracking-tight break-words sm:text-[2rem]">
          {title || <span className="text-subtle-foreground">Untitled blog</span>}
        </Heading>
        {actions && <div className="mt-1 shrink-0">{actions}</div>}
      </header>
      {excerpt && <p className="-mt-1 text-base leading-relaxed text-muted-foreground sm:text-lg">{excerpt}</p>}

      <figure className="grid gap-2">
        <BlogCover src={coverUrl} alt="" className="aspect-[16/9] rounded-2xl sm:aspect-[2/1]" />
        <figcaption className="flex items-center justify-between gap-3 text-xs text-subtle-foreground sm:text-[13px]">
          <BlogSource name={sourceName} url={sourceUrl} />
          {when && (
            <span className="ml-auto shrink-0">
              {dateLabel} {when}
            </span>
          )}
        </figcaption>
      </figure>

      {body.trim() ? <BlogBody text={body} /> : <p className="text-subtle-foreground">Nothing written yet.</p>}

      {kind === "ARTICLE" && originalUrl && (
        <a
          href={originalUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="flex items-center gap-3 rounded-2xl border border-border bg-white p-4 outline-none transition-colors hover:bg-secondary/60 focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
          <Globe className="size-5 shrink-0 text-primary" aria-hidden />
          <span className="min-w-0 flex-1 text-sm">
            <span className="block font-bold">Read the original{sourceName ? ` on ${sourceName}` : ""}</span>
            <span className="block truncate text-muted-foreground">{hostOf(originalUrl)}</span>
          </span>
          <ExternalLink className="size-4 shrink-0 text-subtle-foreground" aria-hidden />
        </a>
      )}
    </article>
  );
}
