"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, Loader2, Lock, RotateCw } from "lucide-react";
import { toast } from "sonner";

import { FormAlert, FormField } from "@/components/auth/form-field";
import { ServiceIcon, withArticle } from "@/components/consultations/consultation-bits";
import { EXPERT_DISPLAY_NAME, ExpertAvatar, ExpertPicker, VerifiedMark } from "@/components/smes/expert-profile";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useBookConsultation, useConsultationService } from "@/hooks/use-consultations";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { useServiceSmes } from "@/hooks/use-smes";
import { isApiError } from "@/lib/api/errors";
import { formatPrice } from "@/lib/consultation-status";
import { normalizeIndianMobile } from "@/lib/validation/profile";

const NOTE_MAX = 2000;

/**
 * Figma "book-consultation": "Consult a chartered accountant", doubts box, "Pay Rs. 500/-" — plus
 * "Choose your expert": only verified experts who offer this service are listed (GET
 * consultation-services/:id/smes), so a Lawyer can't be picked for a CA consultation.
 */
export function BookConsultation({ serviceId }: { serviceId: string }) {
  const router = useRouter();
  const service = useConsultationService(serviceId);
  const profile = useProfile();
  const updateProfile = useUpdateProfile();
  const book = useBookConsultation();
  const experts = useServiceSmes(serviceId);
  const [smeId, setSmeId] = useState<string | null>(null);
  const [smeError, setSmeError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  // Cashfree needs the buyer's mobile number; ask only if the profile doesn't have a valid one.
  const needsPhone = profile.isSuccess && !normalizeIndianMobile(profile.data.phone ?? "");
  const busy = book.isPending || updateProfile.isPending || leaving;
  const expertList = experts.data ?? [];
  // Pick is required whenever there's someone to pick; with nobody available an admin matches later.
  const mustChoose = expertList.length > 0;
  const chosen = expertList.find((e) => e.id === smeId) ?? null;

  // One expert: choose them for the user. A chosen expert who disappears (paused, suspended) is cleared.
  useEffect(() => {
    if (!experts.data) return;
    if (experts.data.length === 1 && !smeId) setSmeId(experts.data[0].id);
    else if (smeId && !experts.data.some((e) => e.id === smeId)) setSmeId(null);
  }, [experts.data, smeId]);

  async function pay() {
    if (!service.data) return;
    if (note.length > NOTE_MAX) return;
    if (mustChoose && !chosen) {
      setSmeError("Choose an expert to continue");
      document.getElementById("book-experts")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (needsPhone) {
      const normalized = normalizeIndianMobile(phone);
      if (!normalized) {
        setPhoneError("Enter a valid 10-digit Indian mobile number");
        document.getElementById("book-phone")?.focus();
        return;
      }
      try {
        await updateProfile.mutateAsync({ phone: normalized });
      } catch (err) {
        setPhoneError(isApiError(err) ? err.message : "Couldn't save your number.");
        return;
      }
    }
    book.mutate(
      { serviceId, smeId: chosen?.id ?? null, note },
      {
        onSuccess: ({ consultation, result }) => {
          if (result === "paid") router.push(`/consultations/${consultation.id}`);
          else setLeaving(true); // Cashfree is taking over the page
        },
        onError: (err) => {
          const id = (err as { consultationId?: string }).consultationId;
          toast.error(err instanceof Error ? err.message : "Couldn't start the payment.");
          // e.g. the expert just paused bookings — refresh who's available.
          if (!id) void experts.refetch();
          // The booking was created — continue (and retry payment) from its page.
          if (id) router.push(`/consultations/${id}`);
        },
      },
    );
  }

  if (service.isPending) {
    return (
      <div className="mx-auto grid max-w-5xl gap-4">
        <Skeleton className="h-8 w-80 rounded-lg" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }
  if (service.isError) {
    return (
      <Card className="mx-auto flex max-w-lg flex-col items-center gap-3 px-6 py-12 text-center">
        <AlertCircle className="size-7 text-destructive" />
        <p className="font-bold">This service isn&apos;t available</p>
        <Button asChild variant="outline">
          <Link href="/consultations">See all services</Link>
        </Button>
      </Card>
    );
  }

  const s = service.data;
  const price = formatPrice(s.price, s.currency);

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6">
      <Link
        href="/consultations"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary outline-none hover:underline focus-visible:underline"
      >
        <ArrowLeft className="size-4" /> Consultation
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-[1.75rem]">Consult {withArticle(s.name.toLowerCase())}</h1>
        <p className="mt-1 text-[15px] text-muted-foreground">Book a consultation</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void pay();
          }}
          className="grid content-start gap-5 rounded-2xl border border-border bg-white p-5 sm:p-6"
        >
          <section id="book-experts" aria-labelledby="book-experts-title" className="grid scroll-mt-24 gap-3">
            <div>
              <h2 id="book-experts-title" className="text-sm font-semibold">
                Choose your expert
              </h2>
              <p className="text-[13px] text-muted-foreground">Verified {s.name.toLowerCase()} experts. Your chat opens with them once you pay.</p>
            </div>
            {experts.isPending ? (
              <div className="grid gap-3">
                <Skeleton className="h-28 rounded-2xl" />
                <Skeleton className="h-28 rounded-2xl" />
              </div>
            ) : experts.isError ? (
              <FormAlert>
                <span className="flex flex-wrap items-center justify-between gap-2">
                  Couldn&apos;t load the experts.
                  <button type="button" onClick={() => experts.refetch()} className="inline-flex cursor-pointer items-center gap-1 font-semibold underline">
                    <RotateCw className="size-3.5" /> Try again
                  </button>
                </span>
              </FormAlert>
            ) : expertList.length === 0 ? (
              <FormAlert tone="info">
                No {s.name.toLowerCase()} experts are free to pick right now. You can still book — we&apos;ll match you with one
                within 24–48 hours of payment.
              </FormAlert>
            ) : (
              <>
                <ExpertPicker
                  experts={expertList}
                  value={smeId}
                  invalid={!!smeError}
                  onChange={(id) => {
                    setSmeId(id);
                    setSmeError(null);
                  }}
                />
                {smeError && (
                  <p role="alert" className="text-[13px] font-medium text-destructive">
                    {smeError}
                  </p>
                )}
              </>
            )}
          </section>

          <FormField
            id="book-note"
            label="Your question"
            hint={`Ready to send as your first message once the chat opens · ${note.length}/${NOTE_MAX}`}
            error={note.length > NOTE_MAX ? `Keep it under ${NOTE_MAX} characters` : undefined}
          >
            <textarea
              id="book-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={7}
              placeholder="Write in brief about your doubts."
              className="w-full resize-y rounded-lg border border-input bg-field px-4 py-3 text-[15px] leading-relaxed outline-none placeholder:text-subtle-foreground focus-visible:border-primary focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-primary/15"
            />
          </FormField>

          {needsPhone && (
            <FormField
              id="book-phone"
              label="Mobile number"
              error={phoneError ?? undefined}
              hint="Required by our payment partner. Saved to your profile; never shown to others."
            >
              <Input
                id="book-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="98765 43210"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setPhoneError(null);
                }}
                aria-invalid={!!phoneError}
              />
            </FormField>
          )}

          <Button type="submit" size="lg" disabled={busy || profile.isPending || experts.isPending} className="w-full">
            {busy && <Loader2 className="animate-spin" />}
            {leaving ? "Opening payment…" : `Pay ${price}`}
          </Button>
          <p className="-mt-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="size-3.5" /> Secure payment by Cashfree. You&apos;ll come back here when it&apos;s done.
          </p>
        </form>

        <aside className="grid gap-4 rounded-2xl border border-border bg-white p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-3">
            <ServiceIcon name={s.name} />
            <div className="min-w-0">
              <p className="font-bold">{s.name}</p>
              <p className="text-lg font-extrabold text-primary">{price}</p>
            </div>
          </div>
          {s.description && <p className="text-sm text-slate-600">{s.description}</p>}
          {chosen && (
            <div className="grid gap-2 border-t border-border pt-4">
              <p className="text-xs font-semibold text-muted-foreground">Your expert</p>
              <div className="flex items-center gap-3">
                <ExpertAvatar expert={chosen} anonymous className="size-10 text-sm" />
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-2 text-sm font-bold">
                    {EXPERT_DISPLAY_NAME} {chosen.isVerified && <VerifiedMark />}
                  </p>
                  <p className="truncate text-[13px] text-muted-foreground">{chosen.headline}</p>
                </div>
              </div>
            </div>
          )}
          <ol className="grid gap-3 border-t border-border pt-4 text-sm">
            {(chosen
              ? [
                  ["Pay securely", "Your booking is confirmed once the payment goes through."],
                  ["Chat with your expert", `The chat opens right after payment and stays open for ${s.durationDays} days.`],
                ]
              : [
                  ["Pay securely", "Your booking is confirmed once the payment goes through."],
                  ["Get matched", "An expert connects with you within 24–48 hours."],
                  ["Chat", `Ask anything — the chat stays open for ${s.durationDays} days.`],
                ]
            ).map(([title, body], i) => (
              <li key={title} className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <span>
                  <span className="font-semibold">{title}</span>
                  <span className="block text-muted-foreground">{body}</span>
                </span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
