"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertCircle, ChevronRight, Loader2, Search, UserPlus, Users } from "lucide-react";

import { ExpertAvatar } from "@/components/smes/expert-profile";
import { SmeStatusBadge } from "@/components/smes/sme-status";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminServices } from "@/hooks/use-admin-services";
import { useAdminSmes } from "@/hooks/use-smes";
import { isApiError } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import type { SmeAdminProfile, SmeVerificationStatus } from "@/types/sme";

const FILTERS: { value: SmeVerificationStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "VERIFIED", label: "Verified" },
  { value: "SUSPENDED", label: "Suspended" },
];

/**
 * Admin: every expert (GET admin/smes), filterable by verification status and service,
 * searchable by name/email. `initialServiceId` comes from `?service=` (service page link).
 */
export function AdminSmes({ initialServiceId }: { initialServiceId?: string }) {
  const [status, setStatus] = useState<SmeVerificationStatus | "ALL">("ALL");
  const [serviceId, setServiceId] = useState(initialServiceId ?? "");
  const services = useAdminServices();
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const list = useAdminSmes({
    status: status === "ALL" ? undefined : status,
    serviceId: serviceId || undefined,
    q: q || undefined,
  });
  const filtered = !!q || status !== "ALL" || !!serviceId;

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Experts</h1>
          <p className="mt-1 text-[15px] text-muted-foreground">
            Add experts, choose which services they can be booked for, and verify them to show them at checkout.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/smes/new">
            <UserPlus /> Add expert
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={status === f.value}
              onClick={() => setStatus(f.value)}
              className={cn(
                "h-9 cursor-pointer rounded-full border px-3.5 text-sm font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                status === f.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white hover:bg-secondary",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <select
          value={serviceId}
          onChange={(e) => setServiceId(e.target.value)}
          aria-label="Filter by service"
          className="h-9 cursor-pointer rounded-full border border-border bg-white px-3.5 text-sm font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
          <option value="">All services</option>
          {(services.data ?? []).map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
              {s.isActive ? "" : " (hidden)"}
            </option>
          ))}
        </select>
        <div className="relative ml-auto w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground" aria-hidden />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email"
            aria-label="Search experts"
            className="pl-9"
          />
        </div>
      </div>

      {list.isPending ? (
        <div className="grid gap-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : list.isError ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <AlertCircle className="size-7 text-destructive" />
          <p className="text-sm text-muted-foreground">{isApiError(list.error) ? list.error.message : "Couldn't load experts."}</p>
          <Button variant="outline" onClick={() => list.refetch()}>
            Try again
          </Button>
        </Card>
      ) : list.items.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
          <Users className="size-8 text-subtle-foreground" />
          <p className="text-lg font-bold">{filtered ? "No experts match" : "No experts yet"}</p>
          <p className="text-sm text-muted-foreground">
            {filtered ? "Try another filter or search." : "Add an expert from an existing IREG account to get started."}
          </p>
        </Card>
      ) : (
        <div className="grid gap-3">
          <p className="text-sm text-muted-foreground">
            {list.total} expert{list.total === 1 ? "" : "s"}
          </p>
          <ul className="grid gap-3">
            {list.items.map((s) => (
              <li key={s.id}>
                <SmeRow sme={s} />
              </li>
            ))}
          </ul>
          {list.hasNextPage && (
            <Button variant="outline" onClick={() => list.fetchNextPage()} disabled={list.isFetchingNextPage} className="mx-auto">
              {list.isFetchingNextPage && <Loader2 className="animate-spin" />}
              Load more
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function SmeRow({ sme: s }: { sme: SmeAdminProfile }) {
  return (
    <Link
      href={`/admin/smes/${s.id}`}
      className="group flex items-center gap-3 rounded-2xl border border-border bg-white p-4 outline-none transition-[border-color,box-shadow] hover:border-slate-300 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/40"
    >
      <ExpertAvatar expert={s} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="font-bold leading-snug">{s.name ?? s.email ?? "Unnamed"}</p>
          <SmeStatusBadge status={s.verificationStatus} />
          {s.verificationStatus === "VERIFIED" && !s.isAcceptingConsultations && (
            <span className="text-xs font-semibold text-muted-foreground">Bookings paused</span>
          )}
        </div>
        <p className="mt-0.5 truncate text-[13px] text-slate-600">{[s.headline, s.email].filter(Boolean).join(" · ")}</p>
        <p className="mt-0.5 truncate text-xs text-subtle-foreground">
          {s.services.length ? s.services.map((x) => x.name).join(", ") : "No services yet"}
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-subtle-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
