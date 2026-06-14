import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { activitiesApi, companiesApi, contactsApi, dashboardApi, dealsApi, quotesApi, servicesApi, usersApi } from "../api/resources";
import type { DealStage, QuoteStatus } from "../types";

export const useCompanies = (q?: string) => useQuery({ queryKey: ["companies", q], queryFn: () => companiesApi.list({ q: q || undefined, limit: 100 }) });
export const useCompany = (id: string) => useQuery({ queryKey: ["companies", id], queryFn: () => companiesApi.get(id), enabled: Boolean(id) });
export const useContacts = (companyId?: string) => useQuery({ queryKey: ["contacts", companyId], queryFn: () => contactsApi.list({ company_id: companyId, limit: 100 }) });
export const useDeals = (filters?: { company_id?: string; q?: string }) => useQuery({ queryKey: ["deals", filters], queryFn: () => dealsApi.list({ ...filters, limit: 100 }) });
export const useDeal = (id: string) => useQuery({ queryKey: ["deals", id], queryFn: () => dealsApi.get(id), enabled: Boolean(id) });
export const useQuotes = (filters?: { deal_id?: string; status?: QuoteStatus }) => useQuery({ queryKey: ["quotes", filters], queryFn: () => quotesApi.list({ ...filters, limit: 100 }) });
export const useServices = () => useQuery({ queryKey: ["services"], queryFn: servicesApi.list });
export const useActivities = (dealId?: string) => useQuery({ queryKey: ["activities", dealId], queryFn: () => activitiesApi.list({ deal_id: dealId }) });
export const useUsers = () => useQuery({ queryKey: ["users"], queryFn: usersApi.list });
export const useDashboard = () => ({
  summary: useQuery({ queryKey: ["dashboard", "summary"], queryFn: dashboardApi.summary }),
  pipeline: useQuery({ queryKey: ["dashboard", "pipeline"], queryFn: dashboardApi.pipeline }),
  activities: useQuery({ queryKey: ["dashboard", "activities"], queryFn: dashboardApi.pendingActivities }),
});

export function useUpdateDealStage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: DealStage }) => dealsApi.updateStage(id, stage),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["deals"] }),
  });
}
