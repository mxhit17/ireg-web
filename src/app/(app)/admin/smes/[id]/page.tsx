import type { Metadata } from "next";

import { AdminGate } from "@/components/admin/admin-gate";
import { AdminSmeDetail } from "@/components/smes/admin-sme-detail";

export const metadata: Metadata = { title: "Expert" };

export default async function AdminSmePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <AdminGate message="Only admins can manage experts." backHref="/consultations" backLabel="Back to Consultation">
      <AdminSmeDetail id={decodeURIComponent(id)} />
    </AdminGate>
  );
}
