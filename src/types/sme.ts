/** Prisma enum `sme_verification_status` (schema_script_8.sql). */
export type SmeVerificationStatus = "PENDING" | "VERIFIED" | "SUSPENDED";

export interface SmeServiceRef {
  id: string;
  name: string;
  slug: string;
}

/**
 * An expert's public profile — what a user sees while checking out
 * (GET consultation-services/:id/smes, GET smes/:id). No email, phone or registration.
 */
export interface SmeProfile {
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
  isAcceptingConsultations: boolean;
  completedConsultations: number;
  services: SmeServiceRef[];
}

/** Admin view (GET admin/smes…) and the SME's own view (GET sme/profile). */
export interface SmeAdminProfile extends SmeProfile {
  email: string | null;
  phone: string | null;
  userStatus: string | null;
  verificationStatus: SmeVerificationStatus;
  verifiedAt: string | null;
  verifiedBy: { id: string; name: string | null } | null;
  registrationAuthority: string | null;
  registrationNumber: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Body for POST/PATCH admin/smes. `null` clears an optional field. */
export interface SmeInput {
  headline?: string;
  bio?: string | null;
  yearsOfExperience?: number | null;
  qualifications?: string[];
  specializations?: string[];
  languages?: string[];
  city?: string | null;
  state?: string | null;
  registrationAuthority?: string | null;
  registrationNumber?: string | null;
  isAcceptingConsultations?: boolean;
  serviceIds?: string[];
}

/** Body for PATCH sme/profile — what an SME may edit about themselves. */
export interface MySmeProfileInput {
  headline?: string;
  bio?: string | null;
  languages?: string[];
  isAcceptingConsultations?: boolean;
}
