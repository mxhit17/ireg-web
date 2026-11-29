import type {
  Consultation,
  ConsultationMessage,
  ConsultationExpert,
  ConsultationParty,
  ConsultationService,
  ConsultationSmeProfile,
  ConsultationStatus,
  MessagePage,
  MessageType,
  Paged,
  PaymentStart,
  PaymentStatus,
  SmeOption,
} from "@/types/consultation";

import { api } from "./client";
import { isApiError } from "./errors";
import { isObj } from "./normalize";

type AnyObj = Record<string, unknown>;
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const num = (v: unknown): number => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
};
const STATUSES: ConsultationStatus[] = [
  "PENDING_PAYMENT",
  "PAID",
  "ASSIGNED",
  "ONGOING",
  "COMPLETED",
  "CANCELLED",
  "EXPIRED",
  "REFUNDED",
];
const status = (v: unknown): ConsultationStatus =>
  STATUSES.includes(v as ConsultationStatus) ? (v as ConsultationStatus) : "PENDING_PAYMENT";
const unwrap = (body: unknown): unknown => (isObj(body) && isObj(body.data) ? body.data : body);
const asArray = (body: unknown): unknown[] =>
  Array.isArray(body) ? body : isObj(body) && Array.isArray(body.data) ? body.data : [];

export function toService(raw: unknown): ConsultationService | null {
  if (!isObj(raw) || !raw.id) return null;
  return {
    id: String(raw.id),
    name: str(raw.name) ?? "Consultation",
    slug: String(raw.slug ?? ""),
    description: str(raw.description),
    price: num(raw.price),
    currency: (str(raw.currency) ?? "INR").trim(),
    durationDays: num(raw.duration_days) || 7,
  };
}

function toParty(raw: unknown): ConsultationParty | null {
  if (!isObj(raw) || !raw.id) return null;
  return { id: String(raw.id), name: str(raw.name), email: str(raw.email) };
}

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function toSmeProfileSummary(raw: unknown): ConsultationSmeProfile | null {
  if (!isObj(raw)) return null;
  const years = raw.years_of_experience;
  return {
    headline: str(raw.headline) ?? "Consultation expert",
    bio: str(raw.bio),
    yearsOfExperience: years === null || years === undefined ? null : num(years),
    qualifications: strings(raw.qualifications),
    specializations: strings(raw.specializations),
    languages: strings(raw.languages),
    city: str(raw.city),
    state: str(raw.state),
    isVerified: raw.verification_status === "VERIFIED",
  };
}

function toExpert(raw: unknown): ConsultationExpert | null {
  const p = toParty(raw);
  if (!p || !isObj(raw)) return null;
  return { ...p, profileImageUrl: str(raw.profile_image_url), profile: toSmeProfileSummary(raw.sme_profiles) };
}

export function toConsultation(raw: unknown): Consultation | null {
  if (!isObj(raw) || !raw.id) return null;
  const createdAt = String(raw.created_at ?? raw.booked_at ?? "");
  return {
    id: String(raw.id),
    status: status(raw.status),
    amount: num(raw.amount),
    currency: (str(raw.currency) ?? "INR").trim(),
    service: toService(raw.consultation_services),
    serviceId: String(raw.service_id ?? ""),
    user: toParty(raw.users_consultations_user_idTousers),
    userId: String(raw.user_id ?? ""),
    sme: toExpert(raw.users_consultations_sme_idTousers),
    smeId: str(raw.sme_id),
    bookedAt: String(raw.booked_at ?? createdAt),
    startedAt: str(raw.started_at),
    expiresAt: str(raw.expires_at),
    completedAt: str(raw.completed_at),
    paymentVerifiedAt: str(raw.payment_verified_at),
    createdAt,
    updatedAt: String(raw.updated_at ?? createdAt),
  };
}

const MESSAGE_TYPES: MessageType[] = ["TEXT", "IMAGE", "DOCUMENT", "SYSTEM"];

export function toMessage(raw: unknown): ConsultationMessage | null {
  if (!isObj(raw) || !raw.id) return null;
  const sender = isObj(raw.users) ? raw.users : null;
  return {
    id: String(raw.id),
    consultationId: String(raw.consultation_id ?? ""),
    senderId: String(raw.sender_id ?? sender?.id ?? ""),
    senderName: str(sender?.name),
    type: MESSAGE_TYPES.includes(raw.message_type as MessageType) ? (raw.message_type as MessageType) : "TEXT",
    content: typeof raw.content === "string" ? raw.content : null,
    attachmentUrl: str(raw.attachment_url),
    createdAt: String(raw.created_at ?? ""),
    readAt: str(raw.read_at),
  };
}

const toList = (body: unknown) => asArray(body).map(toConsultation).filter((c): c is Consultation => !!c);

// ---------------------------------------------------------------------------
// Services (public)
// ---------------------------------------------------------------------------

/** GET consultation-services — active services, oldest first. */
export async function getConsultationServices(): Promise<ConsultationService[]> {
  return asArray(await api.get<unknown>("consultation-services", { auth: false }))
    .map(toService)
    .filter((s): s is ConsultationService => !!s);
}

/** GET consultation-services/:id */
export async function getConsultationService(id: string): Promise<ConsultationService> {
  const s = toService(unwrap(await api.get<unknown>(`consultation-services/${id}`, { auth: false })));
  if (!s) throw new Error("Service not found");
  return s;
}

// ---------------------------------------------------------------------------
// Bookings (signed-in user)
// ---------------------------------------------------------------------------

/**
 * POST consultations { service_id, sme_id? } → a PENDING_PAYMENT consultation at the service's price.
 * With `sme_id` (an expert who offers this service) it goes straight to ASSIGNED once paid.
 */
export async function bookConsultation(serviceId: string, smeId?: string | null): Promise<Consultation> {
  const body = smeId ? { service_id: serviceId, sme_id: smeId } : { service_id: serviceId };
  const c = toConsultation(unwrap(await api.post<unknown>("consultations", body)));
  if (!c) throw new Error("Couldn't create the booking.");
  return c;
}

/** GET consultations/me — the signed-in user's bookings, newest first. */
export async function getMyConsultations(): Promise<Consultation[]> {
  return toList(await api.get<unknown>("consultations/me"));
}

/** GET consultations/:id — booking user, assigned SME or ADMIN. */
export async function getConsultation(id: string): Promise<Consultation> {
  const c = toConsultation(unwrap(await api.get<unknown>(`consultations/${id}`)));
  if (!c) throw new Error("Consultation not found");
  return c;
}

/**
 * POST consultations/:id/payment { return_url } → Cashfree payment session. `return_url` must share
 * its origin with the backend's CASHFREE_RETURN_URL; if it doesn't, retry with the configured one.
 */
export async function startPayment(id: string, returnUrl: string): Promise<PaymentStart> {
  let body: unknown;
  try {
    body = await api.post<unknown>(`consultations/${id}/payment`, { return_url: returnUrl });
  } catch (err) {
    if (isApiError(err) && err.status === 400 && /return_url|origin/i.test(err.message)) {
      body = await api.post<unknown>(`consultations/${id}/payment`, {});
    } else {
      throw err;
    }
  }
  const b = (unwrap(body) ?? {}) as AnyObj;
  if (b.status === "PAID") return { kind: "paid" };
  const session = str(b.payment_session_id);
  if (!session) throw new Error("The payment gateway didn't return a session. Please try again.");
  return {
    kind: "checkout",
    paymentSessionId: session,
    orderId: String(b.order_id ?? ""),
    environment: b.environment === "production" ? "production" : "sandbox",
  };
}

/** GET consultations/:id/payment-status — also marks the booking PAID once Cashfree confirms. */
export async function getPaymentStatus(id: string): Promise<PaymentStatus> {
  const b = (unwrap(await api.get<unknown>(`consultations/${id}/payment-status`)) ?? {}) as AnyObj;
  return { status: status(b.status), orderStatus: str(b.order_status) };
}

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------

/** GET consultations/:id/messages?before&limit — oldest→newest within a page; `before` pages back. */
export async function getMessages(id: string, { before, limit = 50 }: { before?: string; limit?: number } = {}): Promise<MessagePage> {
  const body = await api.get<unknown>(`consultations/${id}/messages`, { query: { before, limit } });
  const b = (unwrap(body) ?? {}) as AnyObj;
  return {
    messages: (Array.isArray(b.messages) ? b.messages : [])
      .map(toMessage)
      .filter((m): m is ConsultationMessage => !!m),
    nextCursor: str(b.next_cursor),
    hasMore: b.has_more === true,
  };
}

/** POST consultations/:id/messages — the first message moves ASSIGNED → ONGOING. */
export async function sendMessage(id: string, content: string): Promise<ConsultationMessage | null> {
  return toMessage(unwrap(await api.post<unknown>(`consultations/${id}/messages`, { message_type: "TEXT", content })));
}

/** PATCH consultations/:id/messages/read — marks the other side's messages as read. */
export async function markMessagesRead(id: string): Promise<void> {
  await api.patch<unknown>(`consultations/${id}/messages/read`);
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

/** POST admin/consultations/:id/assign { sme_id } — PAID/ASSIGNED only; (re)assigns the expert. */
export async function assignConsultation(id: string, smeId: string): Promise<Consultation | null> {
  return toConsultation(unwrap(await api.post<unknown>(`admin/consultations/${id}/assign`, { sme_id: smeId })));
}

/** POST admin/consultations/:id/complete — ASSIGNED/ONGOING only; closes the chat. */
export async function completeConsultation(id: string): Promise<Consultation | null> {
  return toConsultation(unwrap(await api.post<unknown>(`admin/consultations/${id}/complete`)));
}

// ---------------------------------------------------------------------------
// Admin + SME lists — paginated `{ data, meta }` (page from 1, limit ≤ 100)
// ---------------------------------------------------------------------------

function toPaged<T>(body: unknown, map: (raw: unknown) => T | null): Paged<T> {
  const b = isObj(body) ? body : {};
  const meta = isObj(b.meta) ? b.meta : {};
  const items = asArray(body)
    .map(map)
    .filter((x): x is T => x !== null);
  const page = num(meta.page) || 1;
  return {
    items,
    page,
    totalItems: num(meta.totalItems ?? items.length),
    totalPages: num(meta.totalPages) || 1,
    hasNextPage: meta.hasNextPage === true,
  };
}

const PAGE_SIZE = 30;
const listPage = async (path: string, page: number, limit = PAGE_SIZE) =>
  toPaged(await api.get<unknown>(path, { query: { page, limit } }), toConsultation);

/** Admin: paid but not completed (PAID, ASSIGNED, ONGOING), newest first. */
export const getAdminActiveConsultations = (page = 1) => listPage("admin/consultations", page);

/** Admin: COMPLETED, most recently completed first. */
export const getAdminCompletedConsultations = (page = 1) => listPage("admin/consultations/completed", page);

/** SME: my ONGOING consultations (started chats), with the client. */
export const getSmeOngoingConsultations = (page = 1) => listPage("sme/consultations/ongoing", page);

/** SME: my COMPLETED consultations. */
export const getSmeCompletedConsultations = (page = 1) => listPage("sme/consultations/completed", page);

function toSme(raw: unknown): SmeOption | null {
  const p = toParty(raw);
  if (!p || !isObj(raw)) return null;
  const profile = isObj(raw.sme_profiles) ? raw.sme_profiles : null;
  const vs = profile?.verification_status;
  return {
    ...p,
    phone: str(raw.phone),
    profileImageUrl: str(raw.profile_image_url),
    headline: str(profile?.headline),
    verificationStatus: vs === "PENDING" || vs === "VERIFIED" || vs === "SUSPENDED" ? vs : null,
    isAcceptingConsultations: profile?.is_accepting_consultations !== false,
  };
}

/**
 * Admin: active SMEs (all pages, A–Z) for the assign picker. With `serviceId`, only experts who
 * offer that service and aren't suspended — the API rejects anyone else.
 */
export async function getSmes(serviceId?: string): Promise<SmeOption[]> {
  const all: SmeOption[] = [];
  for (let page = 1; page <= 10; page++) {
    const res = toPaged(
      await api.get<unknown>("admin/consultations/smes", { query: { page, limit: 100, service_id: serviceId } }),
      toSme,
    );
    all.push(...res.items);
    if (!res.hasNextPage) break;
  }
  return all;
}
