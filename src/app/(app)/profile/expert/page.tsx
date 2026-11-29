import type { Metadata } from "next";

import { ProfileShell } from "@/components/profile/profile-shell";
import { MyExpertProfile } from "@/components/smes/my-expert-profile";

export const metadata: Metadata = { title: "Expert profile" };

export default function ExpertProfilePage() {
  return (
    <ProfileShell>
      <MyExpertProfile />
    </ProfileShell>
  );
}
