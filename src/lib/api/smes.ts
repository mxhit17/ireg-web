import type { Paged } from "@/types/consultation";
import type {
  MySmeProfileInput,
  SmeAdminProfile,
  SmeInput,
  SmeProfile,
  SmeServiceRef,
  SmeVerificationStatus,
} from "@/types/sme";

import { api } from "./client";
import { isObj } from "./normalize";

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
};
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const unwrap = (body: unknown): unknown => (isObj(body) && isObj(body.data) && !Array.isArray(body.data) ? body.data : body);
const asArray = (body: unknown): unknown[] =>
  Array.isArray(body) ? body : isObj(body) && Array.isArray(body.data) ? body.data : [];

const STATUSES: SmeVerificationStatus[] = ["PENDING", "VERIFIED", "SUSPENDED"];

function toServiceRef(raw: unknown): SmeServiceRef | null {
  if (!isObj(raw) || !raw.id) return null;
  return { id: String(raw.id), name: str(raw.name) ?? "Consultation", slug: String(raw.slug ?? "") };
}

export function toSmeProfile(raw: unknown): SmeProfile | null {
  if (!isObj(raw) || !raw.id) return null;
  return {
    id: String(raw.id),
    name: str(raw.name),
    profileImageUrl: str(raw.profile_image_url),
    headline: str(raw.headline) ?? "Consultation expert",
    bio: str(raw.bio),
    yearsOfExperience: num(raw.years_of_experience),
    qualifications: strings(raw.qualifications),
    specializations: strings(raw.specializations),
    languages: strings(raw.languages),
    city: str(raw.city),
    state: str(raw.state),
    isVerified: raw.is_verified === true,
    isAcceptingConsultations: raw.is_accepting_consultations !== false,
    completedConsultations: num(raw.completed_consultations) ?? 0,
    services: (Array.isArray(raw.services) ? raw.services : []).map(toServiceRef).filter((s): s is SmeServiceRef => !!s),
  };
}

export function toSmeAdmin(raw: unknown): SmeAdminProfile | null {
  const base = toSmeProfile(raw);
  if (!base || !isObj(raw)) return null;
  const by = isObj(raw.verified_by) && raw.verified_by.id ? raw.verified_by : null;
  return {
    ...base,
    email: str(raw.email),
    phone: str(raw.phone),
    userStatus: str(raw.user_status),
    verificationStatus: STATUSES.includes(raw.verification_status as SmeVerificationStatus)
      ? (raw.verification_status as SmeVerificationStatus)
      : "PENDING",
    verifiedAt: str(raw.verified_at),
    verifiedBy: by ? { id: String(by.id), name: str(by.name) } : null,
    registrationAuthority: str(raw.registration_authority),
    registrationNumber: str(raw.registration_number),
    createdAt: String(raw.created_at ?? ""),
    updatedAt: String(raw.updated_at ?? raw.created_at ?? ""),
  };
}

const must = <T>(v: T | null, what: string): T => {
  if (!v) throw new Error(`Couldn't read the ${what}.`);
  return v;
};

/** camelCase form values → the API's snake_case body (undefined keys are left out). */
function toBody(input: SmeInput) {
  return {
    headline: input.headline,
    bio: input.bio,
    years_of_experience: input.yearsOfExperience,
    qualifications: input.qualifications,
    specializations: input.specializations,
    languages: input.languages,
    city: input.city,
    state: input.state,
    registration_authority: input.registrationAuthority,
    registration_number: input.registrationNumber,
    is_accepting_consultations: input.isAcceptingConsultations,
    service_ids: input.serviceIds,
  };
}

// ---------------------------------------------------------------------------
// Public — checkout
// ---------------------------------------------------------------------------

/** GET consultation-services/:id/smes — verified experts taking bookings for this service. */
export async function getServiceSmes(serviceId: string): Promise<SmeProfile[]> {
  return asArray(await api.get<unknown>(`consultation-services/${serviceId}/smes`, { auth: false }))
    .map(toSmeProfile)
    .filter((s): s is SmeProfile => !!s);
}

// ---------------------------------------------------------------------------
// The signed-in SME
// ---------------------------------------------------------------------------

/** GET sme/profile — 404 when this account has no expert profile. */
export async function getMySmeProfile(): Promise<SmeAdminProfile> {
  return must(toSmeAdmin(unwrap(await api.get<unknown>("sme/profile"))), "expert profile");
}

/** PATCH sme/profile — headline, bio, languages, taking bookings. */
export async function updateMySmeProfile(input: MySmeProfileInput): Promise<SmeAdminProfile> {
  const body = {
    headline: input.headline,
    bio: input.bio,
    languages: input.languages,
    is_accepting_consultations: input.isAcceptingConsultations,
  };
  return must(toSmeAdmin(unwrap(await api.patch<unknown>("sme/profile", body))), "expert profile");
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export interface AdminSmeQuery {
  page?: number;
  status?: SmeVerificationStatus;
  serviceId?: string;
  q?: string;
}

/** GET admin/smes — paginated `{ data, meta }`, A–Z. */
export async function getAdminSmes({ page = 1, status, serviceId, q }: AdminSmeQuery = {}): Promise<Paged<SmeAdminProfile>> {
  const body = await api.get<unknown>("admin/smes", {
    query: { page, limit: 30, status, service_id: serviceId, q: q?.trim() || undefined },
  });
  const b = isObj(body) ? body : {};
  const meta = isObj(b.meta) ? b.meta : {};
  const items = asArray(body)
    .map(toSmeAdmin)
    .filter((s): s is SmeAdminProfile => !!s);
  return {
    items,
    page: num(meta.page) ?? page,
    totalItems: num(meta.totalItems) ?? items.length,
    totalPages: num(meta.totalPages) || 1,
    hasNextPage: meta.hasNextPage === true,
  };
}

export async function getAdminSme(id: string): Promise<SmeAdminProfile> {
  return must(toSmeAdmin(unwrap(await api.get<unknown>(`admin/smes/${id}`))), "expert");
}

/** POST admin/smes — grants SME to an existing account (by email) with a PENDING profile. */
export async function createSme(email: string, input: SmeInput): Promise<SmeAdminProfile> {
  return must(toSmeAdmin(unwrap(await api.post<unknown>("admin/smes", { email, ...toBody(input) }))), "expert");
}

export async function updateSme(id: string, input: SmeInput): Promise<SmeAdminProfile> {
  return must(toSmeAdmin(unwrap(await api.patch<unknown>(`admin/smes/${id}`, toBody(input)))), "expert");
}

/** POST admin/smes/:id/verify — needs at least one service. */
export async function verifySme(id: string): Promise<SmeAdminProfile> {
  return must(toSmeAdmin(unwrap(await api.post<unknown>(`admin/smes/${id}/verify`))), "expert");
}

/** POST admin/smes/:id/suspend — hidden from checkout; existing consultations continue. */
export async function suspendSme(id: string): Promise<SmeAdminProfile> {
  return must(toSmeAdmin(unwrap(await api.post<unknown>(`admin/smes/${id}/suspend`))), "expert");
}
