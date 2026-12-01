"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import { FormAlert, FormField } from "@/components/auth/form-field";
import { TEXTAREA } from "@/components/smes/sme-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import type { AdminConsultationService, ConsultationServiceInput } from "@/types/consultation";

const DESC_MAX = 2000;

/** Same rule as the API: "Chartered Accountant" → "chartered-accountant". */
export function slugify(name: string) {
  return (
    name
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 200)
  );
}

interface Values {
  name: string;
  slug: string;
  description: string;
  price: string;
  durationDays: string;
  isActive: boolean;
}
type Errors = Partial<Record<keyof Values, string>>;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Give the service a name, e.g. “Chartered Accountant”";
  else if (v.name.trim().length > 200) e.name = "Keep it under 200 characters";
  if (v.slug.trim() && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.slug.trim()))
    e.slug = "Lowercase letters, numbers and single hyphens only";
  if (v.description.length > DESC_MAX) e.description = `Keep it under ${DESC_MAX} characters`;
  const price = Number(v.price);
  if (!v.price.trim() || !Number.isFinite(price)) e.price = "Enter a price in rupees";
  else if (price < 1) e.price = "At least ₹1 — the payment gateway can't take less";
  else if (price > 10_000_000) e.price = "That's more than ₹1 crore";
  else if (!/^\d+(\.\d{1,2})?$/.test(v.price.trim())) e.price = "Up to 2 decimal places";
  const days = Number(v.durationDays);
  if (!/^\d+$/.test(v.durationDays.trim()) || days < 1 || days > 365) e.durationDays = "Whole days, 1–365";
  return e;
}

/** Create/edit a consultation service. `service` absent → create. */
export function ServiceForm({
  service,
  submitting,
  error,
  submitLabel,
  onSubmit,
}: {
  service?: AdminConsultationService;
  submitting: boolean;
  error?: string | null;
  submitLabel: string;
  onSubmit: (input: ConsultationServiceInput) => void;
}) {
  const create = !service;
  const [v, setV] = useState<Values>({
    name: service?.name ?? "",
    slug: service?.slug ?? "",
    description: service?.description ?? "",
    price: service ? String(service.price) : "",
    durationDays: String(service?.durationDays ?? 7),
    isActive: service?.isActive ?? true,
  });
  // On create the slug follows the name until the admin edits it.
  const [slugTouched, setSlugTouched] = useState(!create);
  const [errors, setErrors] = useState<Errors>({});
  const set = <K extends keyof Values>(k: K, value: Values[K]) => {
    setV((p) => ({ ...p, [k]: value }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };
  const slug = slugTouched ? v.slug : slugify(v.name);

  const priceChanged = service && v.price.trim() !== "" && Number(v.price) !== service.price;
  const daysChanged = service && Number(v.durationDays) !== service.durationDays;

  function submit() {
    const e = validate({ ...v, slug });
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(`svc-${first}`)?.focus();
      return;
    }
    onSubmit({
      name: v.name.trim(),
      slug: slug.trim() || undefined,
      description: v.description.trim() || null,
      price: Number(v.price),
      durationDays: Number(v.durationDays),
      ...(create ? { isActive: v.isActive } : {}),
    });
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="grid gap-5 rounded-2xl border border-border bg-white p-5 sm:p-6"
    >
      {error && <FormAlert>{error}</FormAlert>}

      <FormField id="svc-name" label="Name" error={errors.name} hint="Shown to users, e.g. “Consult a chartered accountant”">
        <Input id="svc-name" value={v.name} onChange={(e) => set("name", e.target.value)} placeholder="Chartered Accountant" aria-invalid={!!errors.name} />
      </FormField>

      <FormField
        id="svc-slug"
        label="Slug"
        error={errors.slug}
        hint={create ? "Made from the name — change it only if you need a different URL key." : "Changing it can break saved links."}
      >
        <Input
          id="svc-slug"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            set("slug", e.target.value.toLowerCase());
          }}
          placeholder="chartered-accountant"
          className="font-mono text-sm"
          aria-invalid={!!errors.slug}
        />
      </FormField>

      <FormField id="svc-description" label="Description" error={errors.description} hint={`Shown on the service card and at checkout · ${v.description.length}/${DESC_MAX}`}>
        <textarea
          id="svc-description"
          rows={3}
          value={v.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Tax on property sales, capital gains, TDS and home-loan benefits."
          aria-invalid={!!errors.description}
          className={TEXTAREA}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="svc-price"
          label="Price (₹)"
          error={errors.price}
          hint={priceChanged ? "Applies to new bookings. Existing ones keep their price." : "What the user pays, in rupees"}
        >
          <Input id="svc-price" inputMode="decimal" value={v.price} onChange={(e) => set("price", e.target.value)} placeholder="500" aria-invalid={!!errors.price} />
        </FormField>
        <FormField
          id="svc-durationDays"
          label="Chat open for (days)"
          error={errors.durationDays}
          hint={daysChanged ? "Applies to new bookings." : "From the first message"}
        >
          <Input
            id="svc-durationDays"
            inputMode="numeric"
            value={v.durationDays}
            onChange={(e) => set("durationDays", e.target.value)}
            aria-invalid={!!errors.durationDays}
          />
        </FormField>
      </div>

      {create && (
        <label className="flex cursor-pointer items-start gap-3 text-[15px]">
          <Checkbox checked={v.isActive} onCheckedChange={(c) => set("isActive", c === true)} className="mt-0.5" />
          <span>
            Live — users can book it
            <span className="block text-[13px] text-muted-foreground">Leave off to set up experts first.</span>
          </span>
        </label>
      )}

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={submitting} className="min-w-40">
          {submitting && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
