"use client";

import { useState } from "react";
import { BadgeCheck, Briefcase, CheckCircle2, Languages, MapPin, UserRound } from "lucide-react";

import { UserAvatar } from "@/components/user/user-avatar";
import { cn } from "@/lib/utils";

/** What every expert view needs — a checkout `SmeProfile` or the expert on a consultation. */
export interface ExpertView {
  id: string;
  name: string | null;
  profileImageUrl: string | null;
  headline: string;
  bio: string | null;
  yearsOfExperience: number | null;
  qualifications: string[];
  specializations: string[];
  languages: string[];
  city: string | null;
  state: string | null;
  isVerified: boolean;
  completedConsultations?: number;
}

/**
 * What clients see instead of an expert's real name. Experts stay anonymous to clients
 * (checkout, My Consultations, the consultation page); admins see real names.
 */
export const EXPERT_DISPLAY_NAME = "IREG Expert";

export function ExpertAvatar({
  expert,
  anonymous = false,
  className,
}: {
  expert: Pick<ExpertView, "name" | "profileImageUrl">;
  /** Generic icon instead of the expert's photo/initials. */
  anonymous?: boolean;
  className?: string;
}) {
  if (anonymous) {
    return (
      <span
        aria-hidden
        className={cn("inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary", className)}
      >
        <UserRound className="size-1/2" />
      </span>
    );
  }
  return (
    <UserAvatar
      user={{ name: expert.name ?? "Expert", profile_image_url: expert.profileImageUrl }}
      className={cn("size-12 text-base", className)}
    />
  );
}

export function VerifiedMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-semibold text-emerald-700", className)}>
      <BadgeCheck className="size-4" aria-hidden /> Verified
    </span>
  );
}

const place = (e: Pick<ExpertView, "city" | "state">) => [e.city, e.state].filter(Boolean).join(", ");

/** One line of quick facts: experience · location · languages · consultations done. */
export function ExpertFacts({ expert, className }: { expert: ExpertView; className?: string }) {
  const where = place(expert);
  const facts: { icon: typeof MapPin; text: string }[] = [];
  if (expert.yearsOfExperience !== null)
    facts.push({ icon: Briefcase, text: `${expert.yearsOfExperience} yr${expert.yearsOfExperience === 1 ? "" : "s"} experience` });
  if (where) facts.push({ icon: MapPin, text: where });
  if (expert.languages.length) facts.push({ icon: Languages, text: expert.languages.join(", ") });
  if (expert.completedConsultations)
    facts.push({ icon: CheckCircle2, text: `${expert.completedConsultations} consultation${expert.completedConsultations === 1 ? "" : "s"} done` });
  if (!facts.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-muted-foreground", className)}>
      {facts.map(({ icon: Icon, text }) => (
        <li key={text} className="inline-flex items-center gap-1">
          <Icon className="size-3.5 shrink-0" aria-hidden />
          {text}
        </li>
      ))}
    </ul>
  );
}

function Chips({ items, tone = "muted" }: { items: string[]; tone?: "muted" | "primary" }) {
  if (!items.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li
          key={t}
          className={cn(
            "rounded-full px-2.5 py-0.5 text-xs font-semibold",
            tone === "primary" ? "bg-primary-soft text-accent-foreground" : "bg-secondary text-slate-700",
          )}
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Bio with "Read more" once it runs past a few lines. */
function Bio({ text, clamp = true }: { text: string; clamp?: boolean }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 220;
  return (
    <div className="grid gap-1">
      <p className={cn("text-sm whitespace-pre-line text-slate-700", clamp && long && !open && "line-clamp-3")}>{text}</p>
      {clamp && long && (
        <button
          type="button"
          onClick={(e) => {
            // Inside a selectable card: don't change the selection.
            e.preventDefault();
            e.stopPropagation();
            setOpen((o) => !o);
          }}
          className="w-fit cursor-pointer text-xs font-semibold text-primary hover:underline"
        >
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}

/**
 * Full expert profile: header, facts, qualifications, specializations, bio. `anonymous` (what
 * clients see) shows "IREG Expert" and a generic avatar instead of the name and photo.
 */
export function ExpertProfile({
  expert,
  anonymous = false,
  clampBio = true,
  className,
}: {
  expert: ExpertView;
  anonymous?: boolean;
  clampBio?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-3", className)}>
      <div className="flex items-start gap-3">
        <ExpertAvatar expert={expert} anonymous={anonymous} />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <div className="flex flex-wrap items-center gap-x-2">
            <p className="font-bold leading-snug">{anonymous ? EXPERT_DISPLAY_NAME : (expert.name ?? "Expert")}</p>
            {expert.isVerified && <VerifiedMark />}
          </div>
          <p className="text-sm text-slate-600">{expert.headline}</p>
        </div>
      </div>
      <ExpertFacts expert={expert} />
      {(expert.qualifications.length > 0 || expert.specializations.length > 0) && (
        <div className="grid gap-1.5">
          <Chips items={expert.qualifications} tone="primary" />
          <Chips items={expert.specializations} />
        </div>
      )}
      {expert.bio && <Bio text={expert.bio} clamp={clampBio} />}
    </div>
  );
}

/**
 * Checkout: pick one expert. A native radio group (keyboard + screen readers), each option
 * showing the expert's profile — anonymously (no name or photo), told apart by headline and facts.
 */
export function ExpertPicker({
  experts,
  value,
  onChange,
  name = "expert",
  invalid = false,
}: {
  experts: ExpertView[];
  value: string | null;
  onChange: (id: string) => void;
  name?: string;
  invalid?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label="Choose your expert" aria-invalid={invalid || undefined} className="grid gap-3">
      {experts.map((e) => {
        const checked = value === e.id;
        return (
          <label
            key={e.id}
            className={cn(
              "relative grid cursor-pointer gap-3 rounded-2xl border bg-white p-4 transition-[border-color,box-shadow] has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40",
              checked ? "border-primary shadow-sm ring-1 ring-primary" : "border-border hover:border-slate-300",
              invalid && !value && "border-destructive/60",
            )}
          >
            <input
              type="radio"
              name={name}
              value={e.id}
              checked={checked}
              onChange={() => onChange(e.id)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "absolute top-4 right-4 flex size-5 items-center justify-center rounded-full border-2",
                checked ? "border-primary bg-primary" : "border-slate-300 bg-white",
              )}
            >
              {checked && <span className="size-2 rounded-full bg-white" />}
            </span>
            <ExpertProfile expert={e} anonymous className="pr-7" />
          </label>
        );
      })}
    </div>
  );
}
