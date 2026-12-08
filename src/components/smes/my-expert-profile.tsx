"use client";

import { useState } from "react";
import { AlertCircle, Loader2, UserRoundX } from "lucide-react";

import { FormAlert, FormField } from "@/components/auth/form-field";
import { ExpertProfile } from "@/components/smes/expert-profile";
import { BIO_MAX, splitList, TEXTAREA } from "@/components/smes/sme-form";
import { SmeStatusBadge } from "@/components/smes/sme-status";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMySmeProfile, useUpdateMySmeProfile } from "@/hooks/use-smes";
import { isApiError } from "@/lib/api/errors";
import type { SmeAdminProfile } from "@/types/sme";

const STATUS_COPY = {
  PENDING: "An admin is reviewing your profile. Users will see you at checkout once you're verified.",
  VERIFIED: "Users see this profile when they book a consultation you offer.",
  SUSPENDED: "Your profile is hidden from users. Your current consultations carry on — contact the IREG team for details.",
} as const;

/** GET/PATCH sme/profile — an expert edits their bio (plus headline, languages and booking pause). */
export function MyExpertProfile() {
  const me = useMySmeProfile();

  if (me.isPending) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-8 w-56 rounded-lg" />
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }
  if (me.isError) {
    const none = isApiError(me.error) && me.error.status === 404;
    return (
      <Card className="flex flex-col items-center gap-3 px-6 py-12 text-center">
        {none ? <UserRoundX className="size-8 text-subtle-foreground" /> : <AlertCircle className="size-7 text-destructive" />}
        <p className="font-bold">{none ? "No expert profile yet" : "Couldn't load your expert profile"}</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          {none ? "Expert profiles are set up by the IREG team. Get in touch if you'd like to offer consultations." : "Please try again."}
        </p>
        {!none && (
          <Button variant="outline" onClick={() => me.refetch()}>
            Try again
          </Button>
        )}
      </Card>
    );
  }
  return <Editor key={me.data.updatedAt} profile={me.data} />;
}

function Editor({ profile: p }: { profile: SmeAdminProfile }) {
  const save = useUpdateMySmeProfile();
  const [headline, setHeadline] = useState(p.headline);
  const [bio, setBio] = useState(p.bio ?? "");
  const [languages, setLanguages] = useState(p.languages.join(", "));
  const [accepting, setAccepting] = useState(p.isAcceptingConsultations);
  const [errors, setErrors] = useState<{ headline?: string; bio?: string; languages?: string }>({});

  const dirty =
    headline.trim() !== p.headline ||
    (bio.trim() || null) !== p.bio ||
    splitList(languages).join("|") !== p.languages.join("|") ||
    accepting !== p.isAcceptingConsultations;

  function submit() {
    const e: typeof errors = {};
    if (!headline.trim()) e.headline = "Add a short headline";
    else if (headline.trim().length > 150) e.headline = "Keep it under 150 characters";
    if (bio.length > BIO_MAX) e.bio = `Keep it under ${BIO_MAX} characters`;
    if (splitList(languages).length > 10) e.languages = "Up to 10";
    setErrors(e);
    if (Object.keys(e).length) return;
    save.mutate({
      headline: headline.trim(),
      bio: bio.trim() || null,
      languages: splitList(languages),
      isAcceptingConsultations: accepting,
    });
  }

  // Live preview of what users will see.
  const preview = {
    ...p,
    headline: headline.trim() || p.headline,
    bio: bio.trim() || null,
    languages: splitList(languages),
    isVerified: p.verificationStatus === "VERIFIED",
  };

  return (
    <section aria-labelledby="expert-title" className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="expert-title" className="text-2xl font-extrabold tracking-tight">
            Expert profile
          </h1>
          <p className="mt-1 text-[15px] text-muted-foreground">{STATUS_COPY[p.verificationStatus]}</p>
        </div>
        <SmeStatusBadge status={p.verificationStatus} />
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="grid gap-4 rounded-2xl border border-border bg-white p-5 sm:p-6"
      >
        {save.error && <FormAlert>{isApiError(save.error) ? save.error.message : "Couldn't save your profile."}</FormAlert>}
        <FormField id="me-headline" label="Headline" error={errors.headline} hint="One line under your name, e.g. “Advocate · Property disputes”">
          <Input id="me-headline" value={headline} onChange={(e) => setHeadline(e.target.value)} aria-invalid={!!errors.headline} />
        </FormField>
        <FormField id="me-bio" label="Bio" error={errors.bio} hint={`Tell clients how you can help · ${bio.length}/${BIO_MAX}`}>
          <textarea
            id="me-bio"
            rows={7}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            aria-invalid={!!errors.bio}
            placeholder="Your experience, the kinds of questions you handle best, how you work with clients…"
            className={TEXTAREA}
          />
        </FormField>
        <FormField id="me-languages" label="Languages" error={errors.languages} hint="Separate with commas">
          <Input id="me-languages" value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="English, Hindi" />
        </FormField>
        <label className="flex cursor-pointer items-start gap-3 text-[15px]">
          <Checkbox checked={accepting} onCheckedChange={(c) => setAccepting(c === true)} className="mt-0.5" />
          <span>
            Taking new bookings
            <span className="block text-[13px] text-muted-foreground">Turn off to stop appearing at checkout for a while.</span>
          </span>
        </label>
        <div className="flex justify-end">
          <Button type="submit" disabled={!dirty || save.isPending} className="min-w-32">
            {save.isPending && <Loader2 className="animate-spin" />}
            Save
          </Button>
        </div>
      </form>

      <div className="grid gap-2">
        <h2 className="text-sm font-bold">Preview</h2>
        <Card className="p-5">
          <ExpertProfile expert={preview} anonymous clampBio={false} />
        </Card>
      </div>

      <Card className="grid gap-2 p-5 text-sm">
        <p className="font-bold">Set by the IREG team</p>
        <dl className="grid gap-1.5">
          <Fact term="Services" value={p.services.map((s) => s.name).join(", ") || "None yet"} />
          <Fact term="Experience" value={p.yearsOfExperience !== null ? `${p.yearsOfExperience} years` : "—"} />
          <Fact term="Qualifications" value={p.qualifications.join(", ") || "—"} />
          <Fact term="Specializations" value={p.specializations.join(", ") || "—"} />
          <Fact term="Location" value={[p.city, p.state].filter(Boolean).join(", ") || "—"} />
        </dl>
        <p className="text-[13px] text-muted-foreground">Ask an admin if any of these need changing.</p>
      </Card>
    </section>
  );
}

function Fact({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="min-w-0 text-right font-medium">{value}</dd>
    </div>
  );
}
