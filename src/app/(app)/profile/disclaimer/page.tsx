import type { Metadata } from "next";

import { ProfileShell } from "@/components/profile/profile-shell";
import { ServicesDisclaimer } from "@/components/profile/services-disclaimer";

export const metadata: Metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <ProfileShell>
      <ServicesDisclaimer />
    </ProfileShell>
  );
}
