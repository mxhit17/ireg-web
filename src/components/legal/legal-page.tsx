import Link from "next/link";

import { Card } from "@/components/ui/card";
import { LEGAL } from "@/lib/legal";

export interface LegalSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

/** Shared layout for the Privacy Policy and Terms: title, date, contents list, numbered sections. */
export function LegalPage({
  title,
  intro,
  sections,
  related,
}: {
  title: string;
  intro: React.ReactNode;
  sections: LegalSection[];
  related: { href: string; label: string }[];
}) {
  return (
    <article className="mx-auto grid max-w-3xl grid-cols-1 gap-6">
      <header className="grid gap-2">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-[2rem]">{title}</h1>
        <p className="text-sm text-muted-foreground">Last updated {LEGAL.lastUpdated}</p>
        <div className="text-[15px] leading-relaxed text-slate-700">{intro}</div>
      </header>

      <Card className="p-5">
        <h2 className="text-xs font-bold tracking-wider text-subtle-foreground uppercase">Contents</h2>
        <ol className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
          {sections.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="font-medium text-primary hover:underline">
                {i + 1}. {s.title}
              </a>
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid gap-8">
        {sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="grid scroll-mt-24 gap-2">
            <h2 id={`${s.id}-title`} className="text-lg font-bold">
              {i + 1}. {s.title}
            </h2>
            <div className="grid gap-3 text-[15px] leading-relaxed text-slate-700 [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5">
              {s.body}
            </div>
          </section>
        ))}
      </div>

      <footer className="flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-5 text-sm">
        {related.map((r) => (
          <Link key={r.href} href={r.href} className="font-semibold text-primary hover:underline">
            {r.label}
          </Link>
        ))}
      </footer>
    </article>
  );
}

/** "email us at …" when an email is set, otherwise the Feedback page. */
export function ContactLine() {
  return LEGAL.contactEmail ? (
    <>
      email us at{" "}
      <a href={`mailto:${LEGAL.contactEmail}`} className="font-semibold text-primary hover:underline">
        {LEGAL.contactEmail}
      </a>
    </>
  ) : (
    <>
      write to us through the{" "}
      <Link href="/feedback" className="font-semibold text-primary hover:underline">
        Feedback
      </Link>{" "}
      page
    </>
  );
}
