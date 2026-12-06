import type { Metadata } from "next";

import { ProjectOverview } from "@/components/projects/project-overview";
import { brandedCard, clip, getProjectForShare, previewPhoto, shareMetadata } from "@/lib/server/share";

type Props = { params: Promise<{ id: string }> };

/** Link preview: the project's first photo, its name, builder and location. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await getProjectForShare(id);
  if (!p) return { title: "Project" };

  const where = [p.locality, p.city].filter(Boolean).join(", ") || p.location;
  const byLine = [p.builderName && `by ${p.builderName}`, where && `in ${where}`].filter(Boolean).join(" ");
  const description =
    clip(p.description, 160) ?? `See ratings, reviews and discussions about ${p.name}${byLine ? ` ${byLine}` : ""} on IREG.`;

  return shareMetadata({
    title: p.name,
    description: byLine && p.description ? `${p.name} ${byLine}. ${description}` : description,
    path: `/projects/${p.id}`,
    image: previewPhoto(p.imageUrl) ?? brandedCard(p.name, [p.builderName, where].filter(Boolean).join(" · "), "Project"),
    imageAlt: p.name,
  });
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  return <ProjectOverview id={id} />;
}
