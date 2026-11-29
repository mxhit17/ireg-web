"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import { FormAlert, FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useConsultationServices } from "@/hooks/use-consultations";
import { cn } from "@/lib/utils";
import type { SmeAdminProfile, SmeInput } from "@/types/sme";

export const TEXTAREA =
  "w-full resize-y rounded-lg border border-input bg-field px-4 py-3 text-[15px] leading-relaxed outline-none placeholder:text-subtle-foreground focus-visible:border-primary focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-primary/15 aria-invalid:border-destructive";

export const BIO_MAX = 3000;

/** "CA, B.Com" → ["CA", "B.Com"] (trimmed, no blanks or repeats). */
export function splitList(v: string): string[] {
  const seen = new Set<string>();
  return v
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x && !seen.has(x.toLowerCase()) && !!seen.add(x.toLowerCase()));
}

interface Values {
  email: string;
  headline: string;
  bio: string;
  years: string;
  qualifications: string;
  specializations: string;
  languages: string;
  city: string;
  state: string;
  registrationAuthority: string;
  registrationNumber: string;
  accepting: boolean;
  serviceIds: string[];
}

const fromProfile = (p?: SmeAdminProfile): Values => ({
  email: p?.email ?? "",
  headline: p?.headline ?? "",
  bio: p?.bio ?? "",
  years: p?.yearsOfExperience?.toString() ?? "",
  qualifications: p?.qualifications.join(", ") ?? "",
  specializations: p?.specializations.join(", ") ?? "",
  languages: p?.languages.join(", ") ?? "",
  city: p?.city ?? "",
  state: p?.state ?? "",
  registrationAuthority: p?.registrationAuthority ?? "",
  registrationNumber: p?.registrationNumber ?? "",
  accepting: p?.isAcceptingConsultations ?? true,
  serviceIds: p?.services.map((s) => s.id) ?? [],
});

type Errors = Partial<Record<keyof Values, string>>;

function validate(v: Values, create: boolean): Errors {
  const e: Errors = {};
  if (create && !/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = "Enter the email of the expert's IREG account";
  if (!v.headline.trim()) e.headline = "Add a short headline, e.g. “Chartered Accountant · Property taxation”";
  else if (v.headline.trim().length > 150) e.headline = "Keep it under 150 characters";
  if (v.bio.length > BIO_MAX) e.bio = `Keep it under ${BIO_MAX} characters`;
  if (v.years.trim() && !/^\d{1,2}$/.test(v.years.trim())) e.years = "Whole years, 0–70";
  else if (v.years.trim() && Number(v.years) > 70) e.years = "Whole years, 0–70";
  if (splitList(v.qualifications).length > 10) e.qualifications = "Up to 10";
  if (splitList(v.specializations).length > 15) e.specializations = "Up to 15";
  if (splitList(v.languages).length > 10) e.languages = "Up to 10";
  return e;
}

const orNull = (s: string) => s.trim() || null;

/**
 * Admin form for an expert: who they are, what they can be booked for (services), and
 * admin-only credentials. `profile` absent → create (needs the account email).
 */
export function SmeForm({
  profile,
  submitting,
  error,
  submitLabel,
  onSubmit,
}: {
  profile?: SmeAdminProfile;
  submitting: boolean;
  error?: string | null;
  submitLabel: string;
  onSubmit: (email: string, input: SmeInput) => void;
}) {
  const create = !profile;
  const services = useConsultationServices();
  const [v, setV] = useState<Values>(() => fromProfile(profile));
  const [errors, setErrors] = useState<Errors>({});
  const set = <K extends keyof Values>(k: K, value: Values[K]) => {
    setV((p) => ({ ...p, [k]: value }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  // Services that are inactive now but still attached stay visible so they can be removed.
  const serviceOptions = [
    ...(services.data ?? []).map((s) => ({ id: s.id, name: s.name })),
    ...(profile?.services ?? []).filter((s) => !services.data?.some((a) => a.id === s.id)).map((s) => ({ id: s.id, name: `${s.name} (inactive)` })),
  ];

  function submit() {
    const e = validate(v, create);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(`sme-${first}`)?.focus();
      return;
    }
    onSubmit(v.email.trim().toLowerCase(), {
      headline: v.headline.trim(),
      bio: orNull(v.bio),
      yearsOfExperience: v.years.trim() ? Number(v.years) : null,
      qualifications: splitList(v.qualifications),
      specializations: splitList(v.specializations),
      languages: splitList(v.languages),
      city: orNull(v.city),
      state: orNull(v.state),
      registrationAuthority: orNull(v.registrationAuthority),
      registrationNumber: orNull(v.registrationNumber),
      isAcceptingConsultations: v.accepting,
      serviceIds: v.serviceIds,
    });
  }

  const text = (k: keyof Values, label: string, opts: { placeholder?: string; hint?: string; type?: string; className?: string } = {}) => (
    <FormField id={`sme-${k}`} label={label} error={errors[k]} hint={opts.hint} className={opts.className}>
      <Input
        id={`sme-${k}`}
        type={opts.type ?? "text"}
        inputMode={k === "years" ? "numeric" : undefined}
        placeholder={opts.placeholder}
        value={v[k] as string}
        onChange={(e) => set(k, e.target.value as never)}
        aria-invalid={!!errors[k]}
      />
    </FormField>
  );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="grid gap-6"
    >
      {error && <FormAlert>{error}</FormAlert>}

      <fieldset className="grid gap-4 rounded-2xl border border-border bg-white p-5 sm:p-6">
        <legend className="px-1 text-sm font-bold">Profile shown to users</legend>
        {create &&
          text("email", "Account email", {
            type: "email",
            placeholder: "expert@example.com",
            hint: "They must already have an IREG account. They'll get the SME role.",
          })}
        {text("headline", "Headline", { placeholder: "Chartered Accountant · Property taxation" })}
        <div className="grid gap-4 sm:grid-cols-3">
          {text("years", "Years of experience", { placeholder: "12" })}
          {text("city", "City", { placeholder: "Gurugram" })}
          {text("state", "State", { placeholder: "Haryana" })}
        </div>
        {text("qualifications", "Qualifications", { placeholder: "CA, B.Com", hint: "Separate with commas" })}
        {text("specializations", "Specializations", { placeholder: "Capital gains, TDS on property", hint: "Separate with commas" })}
        {text("languages", "Languages", { placeholder: "English, Hindi", hint: "Separate with commas" })}
        <FormField id="sme-bio" label="Bio" error={errors.bio} hint={`${v.bio.length}/${BIO_MAX} · the expert can edit this too`}>
          <textarea id="sme-bio" rows={5} value={v.bio} onChange={(e) => set("bio", e.target.value)} aria-invalid={!!errors.bio} className={TEXTAREA} />
        </FormField>
      </fieldset>

      <fieldset className="grid gap-3 rounded-2xl border border-border bg-white p-5 sm:p-6">
        <legend className="px-1 text-sm font-bold">Can be booked for</legend>
        <p className="-mt-1 text-[13px] text-muted-foreground">
          Users only see this expert when booking these services — e.g. a lawyer should not be listed under Chartered Accountant.
        </p>
        {services.isPending ? (
          <Skeleton className="h-20 rounded-lg" />
        ) : services.isError ? (
          <FormAlert>Couldn&apos;t load the consultation services.</FormAlert>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {serviceOptions.map((s) => {
              const checked = v.serviceIds.includes(s.id);
              return (
                <label
                  key={s.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 text-[15px]",
                    checked ? "border-primary bg-primary-soft/40" : "border-border hover:bg-secondary",
                  )}
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(c) =>
                      set("serviceIds", c === true ? [...v.serviceIds, s.id] : v.serviceIds.filter((id) => id !== s.id))
                    }
                  />
                  {s.name}
                </label>
              );
            })}
          </div>
        )}
        {v.serviceIds.length === 0 && !services.isPending && (
          <p className="text-[13px] text-amber-700">Pick at least one service — an expert can&apos;t be verified without one.</p>
        )}
        <label className="mt-1 flex cursor-pointer items-center gap-3 text-[15px]">
          <Checkbox checked={v.accepting} onCheckedChange={(c) => set("accepting", c === true)} />
          Taking new bookings
        </label>
      </fieldset>

      <fieldset className="grid gap-4 rounded-2xl border border-dashed border-border bg-white p-5 sm:p-6">
        <legend className="px-1 text-sm font-bold">Credentials (admins only)</legend>
        <p className="-mt-1 text-[13px] text-muted-foreground">Used to verify the expert. Never shown to users.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("registrationAuthority", "Registration authority", { placeholder: "ICAI / Bar Council of Delhi" })}
          {text("registrationNumber", "Registration number")}
        </div>
      </fieldset>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={submitting} className="min-w-40">
          {submitting && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
