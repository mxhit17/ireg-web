"use client";

import Link from "next/link";
import { AlertCircle, ChevronRight, LayoutGrid, Plus, TriangleAlert } from "lucide-react";

import { ServiceIcon } from "@/components/consultations/consultation-bits";
import { ServiceStatusBadge } from "@/components/services/service-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminServices } from "@/hooks/use-admin-services";
import { isApiError } from "@/lib/api/errors";
import { formatPrice } from "@/lib/consultation-status";
import type { AdminConsultationService } from "@/types/consultation";

/** Admin: every consultation service (GET admin/consultation-services), live ones first. */
export function AdminServices() {
  const services = useAdminServices();

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Consultation services</h1>
          <p className="mt-1 text-[15px] text-muted-foreground">
            What users can book, at what price, and for how long the chat stays open.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/services/new">
            <Plus /> New service
          </Link>
        </Button>
      </div>

      {services.isPending ? (
        <div className="grid gap-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : services.isError ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <AlertCircle className="size-7 text-destructive" />
          <p className="text-sm text-muted-foreground">
            {isApiError(services.error) ? services.error.message : "Couldn't load the services."}
          </p>
          <Button variant="outline" onClick={() => services.refetch()}>
            Try again
          </Button>
        </Card>
      ) : services.data.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
          <LayoutGrid className="size-8 text-subtle-foreground" />
          <p className="text-lg font-bold">No services yet</p>
          <p className="text-sm text-muted-foreground">Create one — e.g. Chartered Accountant, Lawyer or Banker.</p>
        </Card>
      ) : (
        <ul className="grid gap-3">
          {services.data.map((s) => (
            <li key={s.id}>
              <ServiceRow service={s} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ServiceRow({ service: s }: { service: AdminConsultationService }) {
  const noExperts = s.isActive && s.stats.verifiedExperts === 0;
  return (
    <Link
      href={`/admin/services/${s.id}`}
      className="group flex items-center gap-3 rounded-2xl border border-border bg-white p-4 outline-none transition-[border-color,box-shadow] hover:border-slate-300 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/40"
    >
      <ServiceIcon name={s.name} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="font-bold leading-snug">{s.name}</p>
          <ServiceStatusBadge active={s.isActive} />
        </div>
        <p className="mt-0.5 text-[13px] text-slate-600">
          {formatPrice(s.price, s.currency)} · {s.durationDays}-day chat · {s.stats.verifiedExperts} verified expert
          {s.stats.verifiedExperts === 1 ? "" : "s"} · {s.stats.openConsultations} open booking{s.stats.openConsultations === 1 ? "" : "s"}
        </p>
        {noExperts && (
          <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
            <TriangleAlert className="size-3.5" /> No verified experts — users can&apos;t pick one at checkout
          </p>
        )}
      </div>
      <ChevronRight className="size-4 shrink-0 text-subtle-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
