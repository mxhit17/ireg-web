import Link from "next/link";

import { ContactLine, type LegalSection, LegalPage } from "@/components/legal/legal-page";
import { LEGAL, legalName } from "@/lib/legal";

const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="font-semibold text-primary hover:underline">
    {children}
  </Link>
);

const SECTIONS: LegalSection[] = [
  {
    id: "agreement",
    title: "About these terms",
    body: (
      <p>
        These terms are an agreement between you and {legalName()} for your use of the Indian Real Estate Guide website and
        apps (&ldquo;IREG&rdquo;). By creating an account or using IREG you agree to them and to our{" "}
        <A href="/privacy">Privacy Policy</A>. If you don&apos;t agree, please don&apos;t use IREG.
      </p>
    ),
  },
  {
    id: "accounts",
    title: "Your account",
    body: (
      <ul>
        <li>You must be 18 or older to create an account.</li>
        <li>Give accurate details and keep them up to date. Use your own identity — don&apos;t impersonate anyone.</li>
        <li>Keep your password private. You&apos;re responsible for what happens under your account; tell us at once if it&apos;s misused.</li>
        <li>Signing up is free. Some services, such as expert consultations, are paid and priced before you book.</li>
      </ul>
    ),
  },
  {
    id: "community",
    title: "Community rules",
    body: (
      <>
        <p>IREG works because people share honest, first-hand views. When you post comments, replies, ratings or requests:</p>
        <ul>
          <li>Be honest and base reviews on your own experience or verifiable facts.</li>
          <li>Be respectful — no harassment, hate speech, threats or abuse.</li>
          <li>Don&apos;t post anything false or defamatory about a person, builder or project.</li>
          <li>Don&apos;t share other people&apos;s personal information (phone numbers, addresses, documents) without permission.</li>
          <li>
            No spam, scams or undisclosed promotion. If you&apos;re a builder, broker or their representative, say so when
            you post about a project you&apos;re connected to.
          </li>
          <li>Only post content you have the right to share, and nothing illegal.</li>
        </ul>
      </>
    ),
  },
  {
    id: "your-content",
    title: "Your content",
    body: (
      <>
        <p>
          You own what you post. By posting it you give IREG a non-exclusive, royalty-free, worldwide licence to host,
          display, reproduce and share it on IREG and in IREG&apos;s promotion of the platform, for as long as it stays on
          IREG.
        </p>
        <p>
          We may review, hide or remove content, and restrict or close accounts, that break these terms or the law, or
          that we reasonably believe harms users or IREG. You can delete your own comments at any time.
        </p>
      </>
    ),
  },
  {
    id: "information",
    title: "Project information, reviews and articles",
    body: (
      <>
        <p>
          Project details come from public sources, builders and users, and reviews are users&apos; own opinions. We
          don&apos;t verify them all and don&apos;t guarantee they are complete or current. Rankings such as
          &ldquo;Top 10&rdquo; reflect activity on IREG; they are not recommendations to buy or invest.
        </p>
        <p>
          Articles from online sources belong to their publishers; we credit and link to the original. Blogs and knowledge
          base topics are for general information, not legal, tax or financial advice. See our{" "}
          <A href="/profile/disclaimer">Disclaimer</A> for more.
        </p>
      </>
    ),
  },
  {
    id: "consultations",
    title: "Expert consultations",
    body: (
      <ul>
        <li>
          Experts on IREG — lawyers, chartered accountants, bankers, architects and others — are independent professionals,
          not IREG employees. We check their credentials when they join, but their advice is their own.
        </li>
        <li>
          The price and how long the chat stays open are shown before you pay. Payments are processed by our payment
          partner, Cashfree; a booking is confirmed only once payment succeeds.
        </li>
        <li>
          A chat consultation gives general guidance based on what you share. For formal advice, documents or
          representation, engage a professional directly.
        </li>
        <li>
          If something goes wrong with a paid consultation, <ContactLine /> and we&apos;ll look into it, including whether a
          refund is due.
        </li>
        <li>Keep consultations respectful, and don&apos;t use them to contact experts off-platform for unrelated purposes.</li>
      </ul>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: (
      <p>
        Don&apos;t misuse IREG: no scraping or bulk-copying data, no automated accounts, no attempts to break, overload or
        get around our security, and no use of IREG for anything unlawful.
      </p>
    ),
  },
  {
    id: "ip",
    title: "IREG's content and brand",
    body: (
      <p>
        The IREG name, logo, design and software, and content we create, belong to IREG or its licensors. You may use IREG
        for your own personal, non-commercial purposes; please ask us before reusing our content elsewhere.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Disclaimers and liability",
    body: (
      <>
        <p>
          IREG is provided &ldquo;as is&rdquo;. We work to keep it available and accurate but can&apos;t promise it will
          always be error-free or uninterrupted. Property decisions are yours: do your own due diligence and take
          professional advice where needed.
        </p>
        <p>
          To the extent the law allows, IREG is not liable for indirect or consequential losses, or for losses arising from
          users&apos; content, third-party websites, or advice given by independent experts. Where we are liable, our total
          liability to you is limited to the amount you paid IREG in the 12 months before the claim. Nothing in these terms
          limits rights you have under consumer protection law that can&apos;t be excluded.
        </p>
      </>
    ),
  },
  {
    id: "ending",
    title: "Closing your account",
    body: (
      <p>
        You can stop using IREG and ask us to delete your account at any time. We may suspend or close accounts that break
        these terms. Sections that by their nature should continue — such as content licences already used, disclaimers and
        liability — survive after your account closes.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of India. Disputes will be handled by the courts at{" "}
        {LEGAL.jurisdictionCity ?? "the place of IREG's registered office"}, India. Please contact us first — most issues
        can be sorted out quickly.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms as IREG grows. We&apos;ll change the date at the top and let you know of significant
        changes. Continuing to use IREG after an update means you accept the new terms.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Questions about these terms? <ContactLine />.
      </p>
    ),
  },
];

export function TermsAndConditions() {
  return (
    <LegalPage
      title="Terms & Conditions"
      intro={
        <p>
          Welcome to IREG — a one stop property discussion platform for clients, investors, brokers and builders. These terms
          explain the rules for using IREG and what you can expect from us.
        </p>
      }
      sections={SECTIONS}
      related={[
        { href: "/privacy", label: "Privacy Policy" },
        { href: "/profile/disclaimer", label: "Disclaimer" },
      ]}
    />
  );
}
