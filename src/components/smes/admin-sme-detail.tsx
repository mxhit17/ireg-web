"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Ban, BadgeCheck, Loader2 } from "lucide-react";

import { ExpertProfile } from "@/components/smes/expert-profile";
import { SmeForm } from "@/components/smes/sme-form";
import { SME_STATUS_META, SmeStatusBadge } from "@/components/smes/sme-status";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminSme, useCreateSme, useSuspendSme, useUpdateSme, useVerifySme } from "@/hooks/use-smes";
import { isApiError } from "@/lib/api/errors";
import { formatDate } from "@/lib/format";
import type { SmeAdminProfile } from "@/types/sme";

const errText = (err: unknown) => (err ? (isApiError(err) || err instanceof Error ? err.message : "Something went wrong.") : null);

function BackLink() {
  return (
    <Link
      href="/admin/smes"
      className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary outline-none hover:underline focus-visible:underline"
    >
      <ArrowLeft className="size-4" /> Experts
    </Link>
  );
}

/** POST admin/smes — then straight to the new expert's page to verify them. */
export function NewSme() {
  const router = useRouter();
  const create = useCreateSme();
  return (
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6">
      <BackLink />
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Add an expert</h1>
        <p className="mt-1 text-[15px] text-muted-foreground">
          The account gets the SME role and a profile that stays hidden until you verify it.
        </p>
      </div>
      <SmeForm
        submitting={create.isPending}
        error={errText(create.error)}
        submitLabel="Add expert"
        onSubmit={(email, input) => create.mutate({ email, input }, { onSuccess: (sme) => router.push(`/admin/smes/${sme.id}`) })}
      />
    </div>
  );
}

/** One expert: verify / suspend, see the public preview, edit everything. */
export function AdminSmeDetail({ id }: { id: string }) {
  const sme = useAdminSme(id);

  if (sme.isPending) {
    return (
      <div className="mx-auto grid max-w-3xl gap-4">
        <Skeleton className="h-8 w-60 rounded-lg" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  if (sme.isError) {
    const notFound = isApiError(sme.error) && (sme.error.status === 404 || sme.error.status === 400);
    return (
      <Card className="mx-auto flex max-w-lg flex-col items-center gap-3 px-6 py-12 text-center">
        <AlertCircle className="size-7 text-destructive" />
        <p className="font-bold">{notFound ? "Expert not found" : "Couldn't load this expert"}</p>
        <Button asChild variant="outline">
          <Link href="/admin/smes">All experts</Link>
        </Button>
      </Card>
    );
  }
  // key: reset the form when the saved profile changes (e.g. after verify/suspend).
  return <Loaded key={sme.data.updatedAt} sme={sme.data} />;
}

function Loaded({ sme: s }: { sme: SmeAdminProfile }) {
  const update = useUpdateSme(s.id);
  const verify = useVerifySme(s.id);
  const suspend = useSuspendSme(s.id);
  const meta = SME_STATUS_META[s.verificationStatus];
  const busy = verify.isPending || suspend.isPending;

  return (
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6">
      <BackLink />

      <Card className="grid gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <h1 className="text-xl font-extrabold tracking-tight">{s.name ?? "Unnamed expert"}</h1>
            <p className="text-sm text-muted-foreground">{[s.email, s.phone].filter(Boolean).join(" · ")}</p>
          </div>
          <SmeStatusBadge status={s.verificationStatus} />
        </div>
        <p className="text-sm text-slate-600">
          {meta.hint}
          {s.verificationStatus === "VERIFIED" && s.verifiedAt
            ? ` Verified ${formatDate(s.verifiedAt)}${s.verifiedBy?.name ? ` by ${s.verifiedBy.name}` : ""}.`
            : ""}
        </p>
        {(s.registrationAuthority || s.registrationNumber) && (
          <p className="text-sm">
            <span className="text-muted-foreground">Registration: </span>
            <span className="font-medium">{[s.registrationAuthority, s.registrationNumber].filter(Boolean).join(" · ")}</span>
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {s.verificationStatus !== "VERIFIED" && (
            <Button onClick={() => verify.mutate()} disabled={busy || s.services.length === 0}>
              {verify.isPending ? <Loader2 className="animate-spin" /> : <BadgeCheck />}
              {s.verificationStatus === "SUSPENDED" ? "Reinstate & verify" : "Verify expert"}
            </Button>
          )}
          {s.verificationStatus !== "SUSPENDED" && (
            <Button variant="outline" onClick={() => suspend.mutate()} disabled={busy}>
              {suspend.isPending ? <Loader2 className="animate-spin" /> : <Ban />}
              Suspend
            </Button>
          )}
        </div>
        {s.verificationStatus !== "VERIFIED" && s.services.length === 0 && (
          <p className="text-[13px] text-amber-700">Add at least one service below before verifying.</p>
        )}
      </Card>

      <section aria-labelledby="preview-title" className="grid gap-2">
        <h2 id="preview-title" className="text-sm font-bold">
          What users see at checkout
        </h2>
        <Card className="p-5">
          <ExpertProfile expert={{ ...s, isVerified: s.verificationStatus === "VERIFIED" }} anonymous />
        </Card>
      </section>

      <section aria-labelledby="edit-title" className="grid gap-2">
        <h2 id="edit-title" className="text-sm font-bold">
          Edit
        </h2>
        <SmeForm
          profile={s}
          submitting={update.isPending}
          error={errText(update.error)}
          submitLabel="Save changes"
          onSubmit={(_email, input) => update.mutate(input)}
        />
      </section>
    </div>
  );
}
