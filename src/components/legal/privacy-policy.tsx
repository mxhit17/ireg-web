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
    id: "who-we-are",
    title: "Who we are",
    body: (
      <p>
        {legalName()} runs the Indian Real Estate Guide (&ldquo;IREG&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;), a
        platform where clients, investors, brokers and builders discuss and rate real estate projects, read blogs and
        articles, learn real estate terms and book consultations with experts. This policy explains what personal data we
        collect, why, who we share it with and the choices you have. It is written for the Digital Personal Data
        Protection Act, 2023 and other Indian law.
      </p>
    ),
  },
  {
    id: "what-we-collect",
    title: "Information we collect",
    body: (
      <>
        <p>
          <strong>Your account.</strong> Your name, email address and password (stored only as a secure hash, never in
          plain text). Optionally a phone number and a profile photo. When you sign up we email you a one-time code to
          confirm your address.
        </p>
        <p>
          <strong>What you post and do.</strong> Comments, replies, likes and dislikes, project ratings, projects you save,
          project requests (including any photo you upload) and feedback you send us.
        </p>
        <p>
          <strong>Consultations.</strong> The service you book, the expert you choose, your questions and chat messages
          (including any files you share), and the booking and payment status. Our payment partner needs your mobile number
          to process a payment. We never see or store your card, UPI or bank details — those go straight to the payment
          partner.
        </p>
        <p>
          <strong>Experts.</strong> If you are an expert on IREG, your professional profile (headline, bio, experience,
          qualifications, specialisations, languages, city) and the credentials you give us for verification, such as a
          professional registration number. Registration details are seen only by IREG admins.
        </p>
        <p>
          <strong>Usage.</strong> When a project page is opened we record the view with a random visitor ID kept in your
          browser (and your account, if you&apos;re signed in). We use this to count views fairly and rank popular projects.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "How we use your information",
    body: (
      <ul>
        <li>To create and secure your account and keep you signed in.</li>
        <li>To show your comments, ratings and other contributions on the platform.</li>
        <li>To run consultations: connecting you with an expert, opening the chat and taking payment.</li>
        <li>To verify experts before they appear to users.</li>
        <li>To rank projects (for example &ldquo;Top 10&rdquo; and popular lists) from views, saves, comments and ratings.</li>
        <li>To send emails you need, such as sign-up codes and service messages.</li>
        <li>To keep IREG safe: preventing spam, abuse and fraud, and enforcing our Terms.</li>
        <li>To improve IREG using feedback and overall usage.</li>
        <li>To meet legal obligations, such as keeping payment records.</li>
      </ul>
    ),
  },
  {
    id: "what-others-see",
    title: "What other people can see",
    body: (
      <ul>
        <li>Your name appears with the comments and replies you post. Your email and phone number are never shown publicly.</li>
        <li>Ratings are shown as averages for each project, not individually.</li>
        <li>
          In a consultation, the expert sees your name and your messages. Experts are shown to clients as &ldquo;IREG
          Expert&rdquo; with their professional profile, not their personal name.
        </li>
        <li>IREG admins can see what&apos;s needed to run and moderate the platform, including consultation chats.</li>
      </ul>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>
          We don&apos;t sell your personal data. We share it only with service providers that help us run IREG, under
          agreements that limit their use of it, and only as much as they need:
        </p>
        <ul>
          <li>
            <strong>Cashfree Payments</strong> — processes consultation payments.
          </li>
          <li>
            <strong>Cloudinary</strong> — stores and serves photos (profile photos, project photos, blog covers).
          </li>
          <li>
            <strong>Resend</strong> — sends our emails, such as sign-up codes.
          </li>
          <li>
            <strong>Hosting providers</strong> — run our servers and database.
          </li>
        </ul>
        <p>
          We may also disclose information when the law requires it, to protect the rights and safety of our users or the
          public, or as part of a merger or sale of the business (in which case this policy continues to apply).
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    body: (
      <>
        <p>We use a small number of essential items, and no advertising or third-party tracking cookies:</p>
        <ul>
          <li>
            <strong>Sign-in cookies</strong> (<code>ireg_rt</code>, <code>ireg_remember</code>) keep you signed in and
            remember &ldquo;Keep me signed in&rdquo;. They can&apos;t be read by page scripts.
          </li>
          <li>
            <strong>Visitor ID</strong> (<code>ireg_visitor_id</code>, in your browser&apos;s local storage) counts project
            views without double-counting.
          </li>
        </ul>
        <p>Clearing your browser data removes them; you&apos;ll need to sign in again.</p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <p>
        We keep your account data while your account is open. Unconfirmed sign-ups expire automatically. When content is
        deleted it is removed from public view straight away; we may keep a copy for a limited time for safety, dispute
        and legal reasons. Payment and consultation records are kept as long as tax and accounting law requires. When data
        is no longer needed, we delete or anonymise it.
      </p>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        Passwords are hashed, connections are encrypted, and access to personal data is limited to people who need it.
        No system is perfectly secure, so please use a strong password that you don&apos;t use elsewhere, and tell us
        straight away if you think your account has been misused.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights and choices",
    body: (
      <>
        <p>Under the Digital Personal Data Protection Act, 2023 you can:</p>
        <ul>
          <li>ask what personal data we hold about you and how we use it;</li>
          <li>
            correct or update it — most of it directly on your <A href="/profile">Profile</A>;
          </li>
          <li>ask us to delete your data or your account (some records may be kept where the law requires);</li>
          <li>withdraw consent you&apos;ve given — this won&apos;t affect what we did before;</li>
          <li>nominate someone to exercise these rights if you can&apos;t; and</li>
          <li>raise a grievance with us, and if it isn&apos;t resolved, with the Data Protection Board of India.</li>
        </ul>
        <p>
          To do any of these, <ContactLine />. We&apos;ll respond within the time the law requires.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>IREG is for people aged 18 and over. We don&apos;t knowingly collect data from children; if you believe a child has signed up, contact us and we&apos;ll remove the account.</p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy as IREG changes. We&apos;ll change the date at the top, and tell you in the app or by
        email if the change is significant. Using IREG after an update means you accept the updated policy.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact and grievances",
    body: (
      <p>
        For questions about this policy or your data, <ContactLine />
        {LEGAL.grievanceOfficer ? `, attention ${LEGAL.grievanceOfficer} (Grievance Officer)` : ""}.
      </p>
    ),
  },
];

export function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={
        <p>
          Your privacy matters to us. In short: we collect what we need to run IREG, we never sell your data, we don&apos;t
          use advertising trackers, and you can ask us to see, correct or delete your data at any time.
        </p>
      }
      sections={SECTIONS}
      related={[
        { href: "/terms", label: "Terms & Conditions" },
        { href: "/profile/disclaimer", label: "Disclaimer" },
      ]}
    />
  );
}
