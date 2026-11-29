import type { Metadata } from "next";

import { AdminGate } from "@/components/admin/admin-gate";
import { NewSme } from "@/components/smes/admin-sme-detail";

export const metadata: Metadata = { title: "Add an expert" };

export default function NewSmePage() {
  return (
    <AdminGate message="Only admins can add experts." backHref="/consultations" backLabel="Back to Consultation">
      <NewSme />
    </AdminGate>
  );
}
