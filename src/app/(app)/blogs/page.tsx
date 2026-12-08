import type { Metadata } from "next";
import { Suspense } from "react";

import { BlogsHome } from "@/components/blogs/blogs-home";

export const metadata: Metadata = {
  title: "Blogs & Articles",
  description: "IREG's own blogs, plus real estate articles from around the web — each credited and linked to its source.",
};

export default function BlogsPage() {
  return (
    <Suspense>
      <BlogsHome />
    </Suspense>
  );
}
