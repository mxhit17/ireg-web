import type { Metadata } from "next";

import { AdminGate } from "@/components/admin/admin-gate";
import { NewService } from "@/components/services/admin-service-detail";

export const metadata: Metadata = { title: "New consultation service" };

export default function NewServicePage() {
  return (
    <AdminGate message="Only admins can create consultation services." backHref="/consultations" backLabel="Back to Consultation">
      <NewService />
    </AdminGate>
  );
}
