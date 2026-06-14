import { useQuery } from "@tanstack/react-query";
import { companiesApi, dealsApi, quotesApi, servicesApi } from "../../api/resources";

export const useDeals = () => useQuery({ queryKey: ["deals"], queryFn: () => dealsApi.list({ limit: 100 }) });
export const useCompanies = () => useQuery({ queryKey: ["companies"], queryFn: () => companiesApi.list({ limit: 100 }) });
export const useServices = () => useQuery({ queryKey: ["services"], queryFn: servicesApi.list });
export const useQuoteMaybe = (id?: string) => useQuery({ queryKey: ["quotes", id], queryFn: () => quotesApi.get(id!), enabled: Boolean(id) });
