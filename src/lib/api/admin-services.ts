import type { AdminConsultationService, ConsultationServiceInput } from "@/types/consultation";

import { api } from "./client";
import { toService } from "./consultations";
import { isObj } from "./normalize";

const n = (v: unknown) => {
  const x = typeof v === "number" ? v : Number(v);
  return Number.isFinite(x) ? x : 0;
};
const unwrap = (body: unknown): unknown => (isObj(body) && isObj(body.data) ? body.data : body);
const asArray = (body: unknown): unknown[] =>
  Array.isArray(body) ? body : isObj(body) && Array.isArray(body.data) ? body.data : [];

function toAdminService(raw: unknown): AdminConsultationService | null {
  const base = toService(raw);
  if (!base || !isObj(raw)) return null;
  const s = isObj(raw.stats) ? raw.stats : {};
  return {
    ...base,
    isActive: raw.is_active !== false,
    createdAt: String(raw.created_at ?? ""),
    updatedAt: String(raw.updated_at ?? raw.created_at ?? ""),
    stats: {
      experts: n(s.experts),
      verifiedExperts: n(s.verified_experts),
      consultations: n(s.consultations),
      openConsultations: n(s.open_consultations),
    },
  };
}

const one = (body: unknown) => {
  const s = toAdminService(unwrap(body));
  if (!s) throw new Error("Couldn't read the service.");
  return s;
};

const toBody = (i: ConsultationServiceInput) => ({
  name: i.name,
  slug: i.slug,
  description: i.description,
  price: i.price,
  duration_days: i.durationDays,
  is_active: i.isActive,
});

/** GET admin/consultation-services — active first, then oldest first. */
export async function getAdminServices(): Promise<AdminConsultationService[]> {
  return asArray(await api.get<unknown>("admin/consultation-services"))
    .map(toAdminService)
    .filter((s): s is AdminConsultationService => !!s);
}

export async function getAdminService(id: string) {
  return one(await api.get<unknown>(`admin/consultation-services/${id}`));
}

/** POST admin/consultation-services — slug is made from the name when left out. */
export async function createService(input: ConsultationServiceInput) {
  return one(await api.post<unknown>("admin/consultation-services", toBody(input)));
}

/** PATCH — price/duration changes apply to new bookings only. */
export async function updateService(id: string, input: ConsultationServiceInput) {
  return one(await api.patch<unknown>(`admin/consultation-services/${id}`, toBody(input)));
}

export async function setServiceActive(id: string, active: boolean) {
  return one(await api.post<unknown>(`admin/consultation-services/${id}/${active ? "activate" : "deactivate"}`));
}

/** DELETE — only for a service that was never booked (409 otherwise). */
export async function deleteService(id: string): Promise<void> {
  await api.delete<unknown>(`admin/consultation-services/${id}`);
}
