"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createService,
  deleteService,
  getAdminService,
  getAdminServices,
  setServiceActive,
  updateService,
} from "@/lib/api/admin-services";
import { isApiError } from "@/lib/api/errors";
import type { AdminConsultationService, ConsultationServiceInput } from "@/types/consultation";

export const serviceKeys = {
  all: ["admin-services"] as const,
  list: ["admin-services", "list"] as const,
  detail: (id: string) => ["admin-services", "detail", id] as const,
};

const errMsg = (err: unknown, fallback: string) => (isApiError(err) || err instanceof Error ? err.message : fallback);

export function useAdminServices(enabled = true) {
  return useQuery({ queryKey: serviceKeys.list, queryFn: getAdminServices, enabled });
}

export function useAdminService(id: string) {
  return useQuery({ queryKey: serviceKeys.detail(id), queryFn: () => getAdminService(id) });
}

/** After any change: admin lists, the public catalogue, checkout and the expert screens. */
function useInvalidateServices() {
  const qc = useQueryClient();
  return (updated?: AdminConsultationService) => {
    if (updated) qc.setQueryData(serviceKeys.detail(updated.id), updated);
    qc.invalidateQueries({ queryKey: serviceKeys.all });
    qc.invalidateQueries({ queryKey: ["consultations", "services"] });
    qc.invalidateQueries({ queryKey: ["smes"] });
  };
}

export function useCreateService() {
  const refresh = useInvalidateServices();
  return useMutation({
    mutationFn: (input: ConsultationServiceInput) => createService(input),
    onSuccess: (s) => {
      refresh(s);
      toast.success(s.isActive ? "Service created — users can book it now" : "Service created (inactive)");
    },
    onError: (err) => toast.error(errMsg(err, "Couldn't create the service.")),
  });
}

export function useUpdateService(id: string) {
  const refresh = useInvalidateServices();
  return useMutation({
    mutationFn: (input: ConsultationServiceInput) => updateService(id, input),
    onSuccess: (s) => {
      refresh(s);
      toast.success("Service saved");
    },
    onError: (err) => toast.error(errMsg(err, "Couldn't save the service.")),
  });
}

export function useSetServiceActive(id: string) {
  const refresh = useInvalidateServices();
  return useMutation({
    mutationFn: (active: boolean) => setServiceActive(id, active),
    onSuccess: (s) => {
      refresh(s);
      toast.success(s.isActive ? "Service is live — users can book it" : "Service hidden — no new bookings");
    },
    onError: (err) => toast.error(errMsg(err, "Couldn't change the service.")),
  });
}

export function useDeleteService(id: string) {
  const qc = useQueryClient();
  const refresh = useInvalidateServices();
  return useMutation({
    mutationFn: () => deleteService(id),
    onSuccess: () => {
      qc.removeQueries({ queryKey: serviceKeys.detail(id) });
      refresh();
      toast.success("Service deleted");
    },
    onError: (err) => toast.error(errMsg(err, "Couldn't delete the service.")),
  });
}
