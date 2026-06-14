import { useParams } from "@tanstack/react-router";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import { StatusBadge } from "../../components/common/StatusBadge";
import { ActivityFeed } from "../../components/common/ActivityFeed";
import { useActivities, useCompany, useContacts, useDeals, useQuotes } from "../../hooks/useResources";
import { formatCurrency, formatDate } from "../../lib/utils";

export function CompanyDetailPage() {
  const { id } = useParams({ from: "/protected/companies/$id" });
  const company = useCompany(id);
  const contacts = useContacts(id);
  const deals = useDeals({ company_id: id });
  const quotes = useQuotes();
  const activities = useActivities();

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-extrabold">{company.data?.name || "Empresa"}</h2><p className="text-sm text-slate-500">{company.data?.industry || "Detalle de cuenta"}</p></div>
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card><CardHeader><h3 className="font-bold">Deals</h3></CardHeader><CardContent className="space-y-3">{(deals.data || []).map((deal) => <div key={deal.id} className="flex justify-between rounded bg-slate-50 p-3"><span className="font-semibold">{deal.title}</span><span>{formatCurrency(deal.estimated_value)}</span><StatusBadge value={deal.stage} /></div>)}</CardContent></Card>
          <Card><CardHeader><h3 className="font-bold">Cotizaciones</h3></CardHeader><CardContent className="space-y-3">{(quotes.data || []).filter((q) => deals.data?.some((d) => d.id === q.deal_id)).map((quote) => <div key={quote.id} className="flex justify-between rounded bg-slate-50 p-3"><span>{quote.quote_number || quote.id.slice(0, 8)}</span><StatusBadge value={quote.status} /><span>{formatCurrency(quote.total, quote.currency)}</span></div>)}</CardContent></Card>
          <Card><CardHeader><h3 className="font-bold">Actividades</h3></CardHeader><CardContent><ActivityFeed activities={activities.data || []} /></CardContent></Card>
        </div>
        <aside className="space-y-6">
          <Card><CardHeader><h3 className="font-bold">Informacion</h3></CardHeader><CardContent className="space-y-2 text-sm"><p><b>Ciudad:</b> {company.data?.city || "-"}</p><p><b>Pais:</b> {company.data?.country || "-"}</p><p><b>Fuente:</b> {company.data?.source || "-"}</p><p><b>Creada:</b> {formatDate(company.data?.created_at)}</p><p className="text-slate-500">{company.data?.notes}</p></CardContent></Card>
          <Card><CardHeader><h3 className="font-bold">Contactos</h3></CardHeader><CardContent className="space-y-3">{(contacts.data || []).map((contact) => <div key={contact.id} className="rounded border border-slate-100 p-3"><p className="font-semibold">{contact.first_name} {contact.last_name}</p><p className="text-sm text-slate-500">{contact.role || contact.email}</p>{contact.is_primary ? <StatusBadge value="activo" className="mt-2" /> : null}</div>)}</CardContent></Card>
        </aside>
      </div>
    </div>
  );
}
