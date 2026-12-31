import type { Metadata } from "next";
import { Suspense } from "react";

import { BlogsHome } from "@/components/blogs/blogs-home";
import { POST_SECTION } from "@/types/blog";

export const metadata: Metadata = {
  title: POST_SECTION.ARTICLE.title,
  description: POST_SECTION.ARTICLE.description,
};

/** Real estate articles from online sources, credited and linked to the original. */
export default function ArticlesPage() {
  return (
    <Suspense>
      <BlogsHome kind="ARTICLE" />
    </Suspense>
  );
}
