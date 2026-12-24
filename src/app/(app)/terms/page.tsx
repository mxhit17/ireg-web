import type { Metadata } from "next";

import { TermsAndConditions } from "@/components/legal/terms-and-conditions";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The rules for using IREG, including community guidelines and expert consultations.",
};

export default function TermsPage() {
  return <TermsAndConditions />;
}
