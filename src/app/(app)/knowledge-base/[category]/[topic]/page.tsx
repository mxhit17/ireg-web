import type { Metadata } from "next";

import { TopicView } from "@/components/knowledge/topic-view";
import { brandedCard, clip, getTopicForShare, shareMetadata } from "@/lib/server/share";

type Props = { params: Promise<{ category: string; topic: string }> };

/** Link preview: a branded card with the term and its category (topics have no photos). */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, topic } = await params;
  const t = await getTopicForShare(decodeURIComponent(topic));
  if (!t) return { title: "Knowledge Base" };

  return shareMetadata({
    title: t.title,
    description: clip(t.simpleExplanation, 200) ?? clip(t.definition, 200) ?? "Learn real estate terms on IREG.",
    path: `/knowledge-base/${category}/${topic}`,
    image: brandedCard(t.title, clip(t.simpleExplanation ?? t.definition, 120), t.category?.name ?? "Knowledge Base"),
    imageAlt: t.title,
    type: "article",
  });
}

export default async function KnowledgeTopicPage({ params }: Props) {
  const { category, topic } = await params;
  return <TopicView categorySlug={decodeURIComponent(category)} topicSlug={decodeURIComponent(topic)} />;
}
