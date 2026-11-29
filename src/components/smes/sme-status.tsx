import { cn } from "@/lib/utils";
import type { SmeVerificationStatus } from "@/types/sme";

export const SME_STATUS_META: Record<SmeVerificationStatus, { label: string; tone: string; hint: string }> = {
  PENDING: {
    label: "Pending verification",
    tone: "bg-amber-50 text-amber-800 ring-amber-200",
    hint: "Not shown to users yet. Check their credentials, then verify.",
  },
  VERIFIED: {
    label: "Verified",
    tone: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    hint: "Shown at checkout for the services they offer.",
  },
  SUSPENDED: {
    label: "Suspended",
    tone: "bg-rose-50 text-rose-800 ring-rose-200",
    hint: "Hidden from checkout and can't be assigned. Existing consultations carry on.",
  },
};

export function SmeStatusBadge({ status, className }: { status: SmeVerificationStatus; className?: string }) {
  const m = SME_STATUS_META[status];
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", m.tone, className)}>
      {m.label}
    </span>
  );
}
