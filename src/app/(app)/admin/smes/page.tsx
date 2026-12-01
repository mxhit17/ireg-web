import type { Metadata } from "next";

import { AdminGate } from "@/components/admin/admin-gate";
import { AdminSmes } from "@/components/smes/admin-smes";

export const metadata: Metadata = { title: "Experts" };

export default async function AdminSmesPage({ searchParams }: { searchParams: Promise<{ service?: string | string[] }> }) {
  const { service } = await searchParams;
  return (
    <AdminGate message="Only admins can manage experts." backHref="/consultations" backLabel="Back to Consultation">
      {/* key: a different ?service= starts a fresh filter */}
      <AdminSmes key={typeof service === "string" ? service : "all"} initialServiceId={typeof service === "string" ? service : undefined} />
    </AdminGate>
  );
}
