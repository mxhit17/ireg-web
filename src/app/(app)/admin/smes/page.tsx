import type { Metadata } from "next";

import { AdminGate } from "@/components/admin/admin-gate";
import { AdminSmes } from "@/components/smes/admin-smes";

export const metadata: Metadata = { title: "Experts" };

export default function AdminSmesPage() {
  return (
    <AdminGate message="Only admins can manage experts." backHref="/consultations" backLabel="Back to Consultation">
      <AdminSmes />
    </AdminGate>
  );
}
