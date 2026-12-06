import Link from "next/link";
import { ChevronRight, Info } from "lucide-react";

import { Card } from "@/components/ui/card";

const UPDATED = "December 2026";

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Project information",
    body: (
      <>
        Project details on IREG — names, builders, locations, prices, photos, timelines and specifications — come from public
        sources, builders and our users. We try to keep them accurate, but they may be incomplete, out of date or wrong. Always
        confirm details with the builder and the project&apos;s registration on the relevant state RERA website before you
        decide anything.
      </>
    ),
  },
  {
    title: "Ratings, reviews and discussions",
    body: (
      <>
        Ratings, reviews, comments and discussions are the personal opinions of the users who post them. They are not the views
        of IREG, and we do not verify or endorse them. Please weigh them alongside your own research.
      </>
    ),
  },
  {
    title: "Consultations with experts",
    body: (
      <>
        Lawyers, chartered accountants, bankers and other experts on IREG are independent professionals. We check their
        credentials when they join, but the advice they give is their own and IREG does not guarantee any outcome. A chat
        consultation gives general guidance based on what you share; for matters that need formal advice, documents or
        representation, engage a professional directly. Payments are processed securely by our payment partner, Cashfree.
      </>
    ),
  },
  {
    title: "Knowledge base and articles",
    body: (
      <>
        Knowledge base topics and blog articles are for general education. They are not legal, tax, financial or professional
        advice. Rules, fees, procedures and terms vary by state and change over time.
      </>
    ),
  },
  {
    title: "No recommendation to buy or invest",
    body: (
      <>
        IREG is a platform for property discussion. Nothing on IREG — including popularity rankings and top lists — is an offer,
        recommendation or endorsement to buy, sell or invest in any property.
      </>
    ),
  },
  {
    title: "Your decisions",
    body: (
      <>
        Property decisions are yours to make. Do your own due diligence and consult qualified professionals where needed. To
        the extent permitted by law, IREG is not responsible for any loss arising from reliance on information, opinions or
        advice found on the platform.
      </>
    ),
  },
];

/** Profile → Disclaimer: how to read what's on IREG and what our services are (and aren't). */
export function ServicesDisclaimer() {
  return (
    <section aria-labelledby="disclaimer-title" className="grid gap-5">
      <div>
        <h1 id="disclaimer-title" className="text-2xl font-extrabold tracking-tight">
          Disclaimer
        </h1>
        <p className="mt-1 text-[15px] text-muted-foreground">
          About the information, opinions and services on IREG. Last updated {UPDATED}.
        </p>
      </div>

      <Card className="grid gap-5 p-5 sm:p-6">
        {SECTIONS.map((s) => (
          <div key={s.title} className="grid gap-1.5">
            <h2 className="font-bold">{s.title}</h2>
            <p className="text-[15px] leading-relaxed text-slate-600">{s.body}</p>
          </div>
        ))}
        <div className="grid gap-1.5 border-t border-border pt-5">
          <h2 className="font-bold">Spotted something wrong?</h2>
          <p className="text-[15px] leading-relaxed text-slate-600">
            Tell us through{" "}
            <Link href="/feedback" className="font-semibold text-primary hover:underline">
              Feedback
            </Link>{" "}
            and we&apos;ll look into it.
          </p>
        </div>
      </Card>
    </section>
  );
}

/** Short version for the profile page, linking to the full disclaimer. */
export function DisclaimerNotice() {
  return (
    <Link
      href="/profile/disclaimer"
      className="group flex items-start gap-3 rounded-2xl border border-border bg-white p-4 text-sm outline-none transition-colors hover:bg-secondary/60 focus-visible:ring-[3px] focus-visible:ring-ring/40"
    >
      <Info className="mt-0.5 size-[18px] shrink-0 text-primary" aria-hidden />
      <span className="min-w-0 flex-1 text-slate-600">
        <span className="font-bold text-foreground">Disclaimer: </span>
        Project details, reviews and expert advice on IREG are for information and guidance only — not a recommendation to buy
        or invest. Always verify before you decide.{" "}
        <span className="font-semibold text-primary group-hover:underline">Read the full disclaimer</span>
      </span>
      <ChevronRight className="mt-0.5 size-4 shrink-0 text-subtle-foreground" aria-hidden />
    </Link>
  );
}
