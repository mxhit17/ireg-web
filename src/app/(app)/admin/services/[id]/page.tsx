import type { Metadata } from "next";

import { AdminGate } from "@/components/admin/admin-gate";
import { AdminServiceDetail } from "@/components/services/admin-service-detail";

export const metadata: Metadata = { title: "Consultation service" };

export default async function AdminServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <AdminGate message="Only admins can manage consultation services." backHref="/consultations" backLabel="Back to Consultation">
      <AdminServiceDetail id={decodeURIComponent(id)} />
    </AdminGate>
  );
}
