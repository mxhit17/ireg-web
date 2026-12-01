import type { Metadata } from "next";

import { AdminGate } from "@/components/admin/admin-gate";
import { AdminServices } from "@/components/services/admin-services";

export const metadata: Metadata = { title: "Consultation services" };

export default function AdminServicesPage() {
  return (
    <AdminGate message="Only admins can manage consultation services." backHref="/consultations" backLabel="Back to Consultation">
      <AdminServices />
    </AdminGate>
  );
}
