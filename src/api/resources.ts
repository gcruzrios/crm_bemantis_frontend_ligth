import { api } from "./client";
import type { Activity, Company, Contact, Deal, DealStage, Quote, QuoteStatus, Service, User } from "../types";

export const companiesApi = {
  list: (params?: { skip?: number; limit?: number; q?: string }) => api.get<Company[]>("/companies/", { params }).then((r) => r.data),
  get: (id: string) => api.get<Company>(`/companies/${id}`).then((r) => r.data),
  create: (payload: Partial<Company>) => api.post<Company>("/companies/", payload).then((r) => r.data),
  update: (id: string, payload: Partial<Company>) => api.patch<Company>(`/companies/${id}`, payload).then((r) => r.data),
  remove: (id: string) => api.delete(`/companies/${id}`),
};

export const contactsApi = {
  list: (params?: { skip?: number; limit?: number; company_id?: string }) => api.get<Contact[]>("/contacts/", { params }).then((r) => r.data),
  create: (payload: Partial<Contact>) => api.post<Contact>("/contacts/", payload).then((r) => r.data),
};

export const dealsApi = {
  list: (params?: { skip?: number; limit?: number; stage?: DealStage; owner_id?: string; company_id?: string; q?: string }) =>
    api.get<Deal[]>("/deals/", { params }).then((r) => r.data),
  get: (id: string) => api.get<Deal>(`/deals/${id}`).then((r) => r.data),
  create: (payload: Partial<Deal>) => api.post<Deal>("/deals/", payload).then((r) => r.data),
  update: (id: string, payload: Partial<Deal>) => api.patch<Deal>(`/deals/${id}`, payload).then((r) => r.data),
  updateStage: (id: string, stage: DealStage) => api.patch<Deal>(`/deals/${id}/stage`, { stage }).then((r) => r.data),
};

export const quotesApi = {
  list: (params?: { skip?: number; limit?: number; deal_id?: string; status?: QuoteStatus }) => api.get<Quote[]>("/quotes/", { params }).then((r) => r.data),
  get: (id: string) => api.get<Quote>(`/quotes/${id}`).then((r) => r.data),
  create: (payload: Partial<Quote>) => api.post<Quote>("/quotes/", payload).then((r) => r.data),
  update: (id: string, payload: Partial<Quote>) => api.patch<Quote>(`/quotes/${id}`, payload).then((r) => r.data),
  send: (id: string) => api.post<Quote>(`/quotes/${id}/send`).then((r) => r.data),
  status: (id: string, status: QuoteStatus) => api.patch<Quote>(`/quotes/${id}/status`, { status }).then((r) => r.data),
  pdfUrl: (id: string) => `${api.defaults.baseURL}/quotes/${id}/pdf`,
};

export const servicesApi = {
  list: () => api.get<Service[]>("/services/").then((r) => r.data),
  create: (payload: Partial<Service>) => api.post<Service>("/services/", payload).then((r) => r.data),
  update: (id: string, payload: Partial<Service>) => api.patch<Service>(`/services/${id}`, payload).then((r) => r.data),
  remove: (id: string) => api.delete(`/services/${id}`),
};

export const activitiesApi = {
  list: (params?: { deal_id?: string; contact_id?: string; pending?: boolean }) => api.get<Activity[]>("/activities/", { params }).then((r) => r.data),
  create: (payload: Partial<Activity>) => api.post<Activity>("/activities/", payload).then((r) => r.data),
  complete: (id: string) => api.patch<Activity>(`/activities/${id}/complete`).then((r) => r.data),
};

export const dashboardApi = {
  summary: () => api.get<Record<string, unknown>>("/dashboard/summary").then((r) => r.data),
  pipeline: () => api.get<Array<Record<string, unknown>>>("/dashboard/pipeline").then((r) => r.data),
  pendingActivities: () => api.get<Activity[]>("/dashboard/activities/pending").then((r) => r.data),
};

export const usersApi = {
  list: () => api.get<User[]>("/users/").then((r) => r.data),
};
