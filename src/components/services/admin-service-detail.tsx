"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Trash2, TriangleAlert, Users } from "lucide-react";

import { ServiceIcon } from "@/components/consultations/consultation-bits";
import { ServiceStatusBadge } from "@/components/services/service-badge";
import { ServiceForm } from "@/components/services/service-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminService, useCreateService, useDeleteService, useSetServiceActive, useUpdateService } from "@/hooks/use-admin-services";
import { isApiError } from "@/lib/api/errors";
import { formatPrice } from "@/lib/consultation-status";
import type { AdminConsultationService } from "@/types/consultation";

const errText = (err: unknown) => (err ? (isApiError(err) || err instanceof Error ? err.message : "Something went wrong.") : null);

function BackLink() {
  return (
    <Link
      href="/admin/services"
      className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary outline-none hover:underline focus-visible:underline"
    >
      <ArrowLeft className="size-4" /> Services
    </Link>
  );
}

/** POST admin/consultation-services, then on to the new service to add experts. */
export function NewService() {
  const router = useRouter();
  const create = useCreateService();
  return (
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6">
      <BackLink />
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">New consultation service</h1>
        <p className="mt-1 text-[15px] text-muted-foreground">
          After creating it, link experts to it from their profiles so users can pick them at checkout.
        </p>
      </div>
      <ServiceForm
        submitting={create.isPending}
        error={errText(create.error)}
        submitLabel="Create service"
        onSubmit={(input) => create.mutate(input, { onSuccess: (s) => router.push(`/admin/services/${s.id}`) })}
      />
    </div>
  );
}

export function AdminServiceDetail({ id }: { id: string }) {
  const service = useAdminService(id);
  if (service.isPending) {
    return (
      <div className="mx-auto grid max-w-3xl gap-4">
        <Skeleton className="h-8 w-60 rounded-lg" />
        <Skeleton className="h-44 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  if (service.isError) {
    const notFound = isApiError(service.error) && (service.error.status === 404 || service.error.status === 400);
    return (
      <Card className="mx-auto flex max-w-lg flex-col items-center gap-3 px-6 py-12 text-center">
        <AlertCircle className="size-7 text-destructive" />
        <p className="font-bold">{notFound ? "Service not found" : "Couldn't load this service"}</p>
        <Button asChild variant="outline">
          <Link href="/admin/services">All services</Link>
        </Button>
      </Card>
    );
  }
  return <Loaded key={service.data.updatedAt} service={service.data} />;
}

function Loaded({ service: s }: { service: AdminConsultationService }) {
  const update = useUpdateService(s.id);
  const toggle = useSetServiceActive(s.id);

  const stats: [string, number][] = [
    ["Verified experts", s.stats.verifiedExperts],
    ["All linked experts", s.stats.experts],
    ["Open bookings", s.stats.openConsultations],
    ["All bookings", s.stats.consultations],
  ];

  return (
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6">
      <BackLink />

      <Card className="grid gap-4 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <ServiceIcon name={s.name} />
          <div className="grid min-w-0 flex-1 gap-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h1 className="text-xl font-extrabold tracking-tight">{s.name}</h1>
              <ServiceStatusBadge active={s.isActive} />
            </div>
            <p className="text-sm text-muted-foreground">
              {formatPrice(s.price, s.currency)} · chat open {s.durationDays} day{s.durationDays === 1 ? "" : "s"} ·{" "}
              <span className="font-mono text-xs">{s.slug}</span>
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-muted px-3 py-2.5">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-lg font-extrabold">{value}</dd>
            </div>
          ))}
        </dl>

        {s.isActive && s.stats.verifiedExperts === 0 && (
          <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-[13px] text-amber-800">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            Users can book this, but there&apos;s no verified expert to pick — an admin will have to assign one after payment.
          </p>
        )}
        {!s.isActive && (
          <p className="text-[13px] text-muted-foreground">
            Hidden from users and can&apos;t be booked. Existing bookings carry on as normal.
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            variant={s.isActive ? "outline" : "default"}
            onClick={() => toggle.mutate(!s.isActive)}
            disabled={toggle.isPending}
          >
            {toggle.isPending ? <Loader2 className="animate-spin" /> : s.isActive ? <EyeOff /> : <Eye />}
            {s.isActive ? "Hide from users" : "Make live"}
          </Button>
          <Button asChild variant="outline">
            <Link href={`/admin/smes?service=${s.id}`}>
              <Users /> Experts for this service
            </Link>
          </Button>
          {s.stats.consultations === 0 && <DeleteService service={s} />}
        </div>
      </Card>

      <section aria-labelledby="edit-title" className="grid gap-2">
        <h2 id="edit-title" className="text-sm font-bold">
          Edit
        </h2>
        <ServiceForm
          service={s}
          submitting={update.isPending}
          error={errText(update.error)}
          submitLabel="Save changes"
          onSubmit={(input) => update.mutate(input)}
        />
      </section>
    </div>
  );
}

/** Only offered for services that were never booked; the API enforces it too. */
function DeleteService({ service: s }: { service: AdminConsultationService }) {
  const router = useRouter();
  const del = useDeleteService(s.id);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)} className="text-destructive hover:bg-red-50 hover:text-destructive">
        <Trash2 /> Delete
      </Button>
      <dialog
        ref={ref}
        aria-labelledby="delete-service-title"
        onCancel={(e) => {
          e.preventDefault();
          if (!del.isPending) setOpen(false);
        }}
        onClick={(e) => {
          if (e.target === ref.current && !del.isPending) setOpen(false);
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-white p-0 text-foreground shadow-2xl backdrop:bg-slate-900/45"
      >
        <div className="grid gap-4 p-5 sm:p-6">
          <div className="grid gap-1">
            <h2 id="delete-service-title" className="text-lg font-bold">
              Delete {s.name}?
            </h2>
            <p className="text-sm text-muted-foreground">
              It has never been booked, so it can be removed for good.
              {s.stats.experts > 0 &&
                ` ${s.stats.experts} expert${s.stats.experts === 1 ? " is" : "s are"} linked to it and will be unlinked.`}{" "}
              This can&apos;t be undone.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={del.isPending}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => del.mutate(undefined, { onSuccess: () => router.push("/admin/services") })}
              disabled={del.isPending}
            >
              {del.isPending && <Loader2 className="animate-spin" />}
              Delete
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
