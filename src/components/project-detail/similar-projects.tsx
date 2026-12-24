"use client";

import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";

import { ProjectThumb } from "@/components/projects/project-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useInView } from "@/hooks/use-in-view";
import { useSimilarProjects } from "@/hooks/use-projects";
import { formatPriceRange, formatProjectLocation } from "@/lib/format";
import type { ProjectSummary, SimilarProject } from "@/types/project";

/** Short label for why a project was suggested, e.g. "Also in Sector 62". */
function reasonLabel(s: SimilarProject, current: ProjectSummary) {
  switch (s.reason) {
    case "SAME_LOCALITY":
      return `Also in ${current.locality ?? s.locality ?? "this area"}`;
    case "SAME_BUILDER":
      return `More by ${current.builderName ?? s.builderName ?? "this builder"}`;
    case "SAME_CITY":
      return `Also in ${current.city ?? s.city ?? "this city"}`;
    case "POPULAR":
      return "Popular on IREG";
    default:
      return "Similar project";
  }
}

/**
 * The page's footer: up to six projects like this one (GET projects/:id/similar — same locality,
 * builder, city, type or price range; popular ones fill any gaps). Loads when it nears the screen.
 */
export function SimilarProjects({ project }: { project: ProjectSummary }) {
  const { ref, inView } = useInView<HTMLElement>({ rootMargin: "600px" });
  const similar = useSimilarProjects(project.id, inView);
  const items = similar.data ?? [];

  // Nothing to show (or it failed): leave no empty box behind.
  if (similar.isError || (similar.isSuccess && items.length === 0)) return <section ref={ref} aria-hidden />;

  return (
    <section ref={ref} aria-labelledby="similar-title" className="grid gap-4 border-t border-border pt-8">
      <div>
        <h2 id="similar-title" className="text-xl font-bold tracking-tight">
          Similar projects
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {project.locality || project.city
            ? `More to explore around ${project.locality ?? project.city}${project.builderName ? ` and from ${project.builderName}` : ""}.`
            : "More projects people are discussing on IREG."}
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {!similar.isSuccess
          ? [0, 1, 2].map((i) => (
              <li key={i}>
                <Skeleton className="h-[248px] rounded-2xl" />
              </li>
            ))
          : items.map((s) => {
              const where = formatProjectLocation(s);
              const price = formatPriceRange(s.minPrice, s.maxPrice);
              return (
                <li key={s.id}>
                  <Link
                    href={`/projects/${s.id}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white outline-none transition-[border-color,box-shadow] hover:border-slate-300 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/40"
                  >
                    <div className="relative">
                      <ProjectThumb src={s.imageUrl} className="aspect-[16/9] h-auto w-full rounded-none" />
                      <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-sm">
                        {reasonLabel(s, project)}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col gap-1 p-4">
                      {s.builderName && (
                        <p className="truncate text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                          {s.builderName}
                        </p>
                      )}
                      <p className="line-clamp-2 font-bold leading-snug group-hover:text-primary">{s.name}</p>
                      {where && (
                        <p className="flex min-w-0 items-center gap-1 text-[13px] text-slate-600">
                          <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden />
                          <span className="truncate">{where}</span>
                        </p>
                      )}
                      <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-sm">
                        <span className="font-semibold text-foreground">{price ?? ""}</span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary">
                          View <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
      </ul>
    </section>
  );
}
