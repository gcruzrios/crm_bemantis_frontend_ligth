export type UserRole = "admin" | "vendedor" | "visualizador";
export type DealStage = "prospecto" | "calificado" | "propuesta" | "negociacion" | "ganado" | "perdido";
export type QuoteStatus = "borrador" | "enviada" | "aceptada" | "rechazada" | "expirada";
export type CompanySource = "referido" | "web" | "evento" | "llamada" | "redes_sociales" | "publicidad" | "otro";
export type ActivityType = "llamada" | "email" | "reunion" | "tarea" | "nota";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  country: string | null;
  city: string | null;
  source: CompanySource | null;
  notes: string | null;
  created_at: string;
}

export interface Contact {
  id: string;
  company_id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  role: string | null;
  is_primary: boolean;
  created_at: string;
}

export interface Deal {
  id: string;
  company_id: string;
  contact_id: string | null;
  owner_id: string;
  title: string;
  stage: DealStage;
  estimated_value: string | null;
  probability: number | null;
  expected_close_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface QuoteItem {
  id?: string;
  quote_id?: string;
  service_id: string | null;
  description: string;
  quantity: string | number;
  unit_price: string | number;
  line_total?: string;
}

export interface Quote {
  id: string;
  deal_id: string;
  quote_number: string | null;
  status: QuoteStatus;
  valid_until: string | null;
  subtotal: string;
  tax_rate: string;
  total: string;
  currency: string;
  notes: string | null;
  created_at: string;
  sent_at: string | null;
  items: QuoteItem[];
}

export interface Service {
  id: string;
  name: string;
  description: string | null;
  default_price: string | null;
  unit: string | null;
  is_active: boolean;
}

export interface Activity {
  id: string;
  deal_id: string | null;
  contact_id: string | null;
  owner_id: string;
  type: ActivityType;
  subject: string;
  description: string | null;
  due_date: string | null;
  completed_at: string | null;
  created_at: string;
}
