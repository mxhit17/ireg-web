import type { Metadata } from "next";

import { PrivacyPolicy } from "@/components/legal/privacy-policy";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What personal data IREG collects, how it's used and shared, and your rights.",
};

export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
