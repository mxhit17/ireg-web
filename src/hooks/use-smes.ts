"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner";

import { isApiError } from "@/lib/api/errors";
import {
  type AdminSmeQuery,
  createSme,
  getAdminSme,
  getAdminSmes,
  getMySmeProfile,
  getServiceSmes,
  suspendSme,
  updateMySmeProfile,
  updateSme,
  verifySme,
} from "@/lib/api/smes";
import type { MySmeProfileInput, SmeAdminProfile, SmeInput } from "@/types/sme";

export const smeKeys = {
  all: ["smes"] as const,
  forService: (serviceId: string) => ["smes", "service", serviceId] as const,
  mine: ["smes", "mine"] as const,
  adminList: (q: Omit<AdminSmeQuery, "page">) => ["smes", "admin", "list", q] as const,
  adminDetail: (id: string) => ["smes", "admin", "detail", id] as const,
};

const errMsg = (err: unknown, fallback: string) => (isApiError(err) || err instanceof Error ? err.message : fallback);

/** Checkout: verified experts who offer this service and are taking bookings. */
export function useServiceSmes(serviceId: string) {
  return useQuery({
    queryKey: smeKeys.forService(serviceId),
    queryFn: () => getServiceSmes(serviceId),
    staleTime: 2 * 60 * 1000,
  });
}

// ---------------------------------------------------------------------------
// The signed-in SME
// ---------------------------------------------------------------------------

/** 404 → the account has no expert profile (not an error to retry). */
export function useMySmeProfile(enabled = true) {
  return useQuery({
    queryKey: smeKeys.mine,
    queryFn: getMySmeProfile,
    enabled,
    retry: (count, err) => !(isApiError(err) && err.status === 404) && count < 2,
  });
}

export function useUpdateMySmeProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: MySmeProfileInput) => updateMySmeProfile(input),
    onSuccess: (profile) => {
      qc.setQueryData(smeKeys.mine, profile);
      qc.invalidateQueries({ queryKey: ["smes", "service"] });
      toast.success("Profile saved");
    },
    onError: (err) => toast.error(errMsg(err, "Couldn't save your profile.")),
  });
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export function useAdminSmes(filters: Omit<AdminSmeQuery, "page">, enabled = true) {
  const query = useInfiniteQuery({
    queryKey: smeKeys.adminList(filters),
    queryFn: ({ pageParam }) => getAdminSmes({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasNextPage ? last.page + 1 : undefined),
    enabled,
  });
  const items = useMemo(() => (query.data?.pages ?? []).flatMap((p) => p.items), [query.data]);
  return { ...query, items, total: query.data?.pages[0]?.totalItems ?? 0 };
}

export function useAdminSme(id: string) {
  return useQuery({ queryKey: smeKeys.adminDetail(id), queryFn: () => getAdminSme(id) });
}

function useSmeWrite<V>(fn: (v: V) => Promise<SmeAdminProfile>, success: string, failure: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (sme) => {
      qc.setQueryData(smeKeys.adminDetail(sme.id), sme);
      qc.invalidateQueries({ queryKey: smeKeys.all });
      // The assign picker lists experts per service.
      qc.invalidateQueries({ queryKey: ["consultations", "smes"] });
      toast.success(success);
    },
    onError: (err) => toast.error(errMsg(err, failure)),
  });
}

export function useCreateSme() {
  return useSmeWrite(
    ({ email, input }: { email: string; input: SmeInput }) => createSme(email, input),
    "Expert added — verify them to show them at checkout",
    "Couldn't add the expert.",
  );
}

export function useUpdateSme(id: string) {
  return useSmeWrite((input: SmeInput) => updateSme(id, input), "Expert saved", "Couldn't save the expert.");
}

export function useVerifySme(id: string) {
  return useSmeWrite(() => verifySme(id), "Expert verified — now shown at checkout", "Couldn't verify the expert.");
}

export function useSuspendSme(id: string) {
  return useSmeWrite(() => suspendSme(id), "Expert suspended — hidden from checkout", "Couldn't suspend the expert.");
}

