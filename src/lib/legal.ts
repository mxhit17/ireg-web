/**
 * Facts the Privacy Policy and Terms rely on. Fill these in before launch — anything left null
 * falls back to the in-app Feedback page or general wording.
 */
export const LEGAL = {
  /** Shown as "Last updated". Change it whenever either document changes. */
  lastUpdated: "18 December 2026",
  /** Registered business name behind IREG, e.g. "IREG Technologies Pvt. Ltd.". */
  companyName: null as string | null,
  /** Email for privacy requests and grievances (DPDP Act 2023), e.g. "privacy@ireg.in". */
  contactEmail: null as string | null,
  /** Named Grievance Officer, if you appoint one. */
  grievanceOfficer: null as string | null,
  /** City whose courts handle disputes, e.g. "Gurugram, Haryana". */
  jurisdictionCity: null as string | null,
};

/** "IREG" or "IREG (Your Company Pvt. Ltd.)". */
export const legalName = () => (LEGAL.companyName ? `IREG (${LEGAL.companyName})` : "IREG");
