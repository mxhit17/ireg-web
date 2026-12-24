import type { Metadata } from "next";
import { Figtree } from "next/font/google";

import { QueryProvider } from "@/components/providers/query-provider";
import { brandedCard, getSiteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/server/share";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

const SITE_DESCRIPTION_SHORT = "One stop property discussion platform for clients, investor, brokers and builders.";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

/** Site-wide defaults; projects, blogs and topics override these with their own preview. */
export async function generateMetadata(): Promise<Metadata> {
  const image = brandedCard("Indian Real Estate Guide", SITE_DESCRIPTION_SHORT);
  return {
    metadataBase: await getSiteUrl(),
    title: {
      default: "IREG – Indian Real Estate Guide",
      template: "%s · IREG",
    },
    description: SITE_DESCRIPTION,
    applicationName: SITE_NAME,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      title: "IREG – Indian Real Estate Guide",
      description: SITE_DESCRIPTION,
      images: [{ url: image, width: 1200, height: 630, alt: "IREG – Indian Real Estate Guide" }],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={figtree.variable}>
      <body className="min-h-dvh font-sans">
        <QueryProvider>
          {children}
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  );
}
