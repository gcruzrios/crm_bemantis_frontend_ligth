import { Link, useParams } from "@tanstack/react-router";
import { toast } from "sonner";
import { ActivityFeed } from "../../components/common/ActivityFeed";
import { StatusBadge } from "../../components/common/StatusBadge";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import { useActivities, useCompany, useDeal, useQuotes, useUpdateDealStage } from "../../hooks/useResources";
import type { DealStage } from "../../types";
import { formatCurrency, formatDate } from "../../lib/utils";

const stages: DealStage[] = ["prospecto", "calificado", "propuesta", "negociacion", "ganado", "perdido"];

export function DealDetailPage() {
  const { id } = useParams({ from: "/protected/deals/$id" });
  const deal = useDeal(id);
  const company = useCompany(deal.data?.company_id || "");
  const quotes = useQuotes({ deal_id: id });
  const activities = useActivities(id);
  const updateStage = useUpdateDealStage();

  async function setStage(stage: DealStage) {
    await updateStage.mutateAsync({ id, stage });
    toast.success("Etapa actualizada");
    deal.refetch();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between gap-3">
        <div><h2 className="text-2xl font-extrabold">{deal.data?.title || "Deal"}</h2><p className="text-sm text-slate-500">{company.data?.name || "Empresa asociada"}</p></div>
        <Link to="/quotes/new"><Button>Nueva Cotizacion</Button></Link>
      </div>
      <Card><CardContent>
        <div className="flex flex-wrap gap-2">{stages.map((stage) => <button key={stage} onClick={() => setStage(stage)} className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${deal.data?.stage === stage ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}>{stage}</button>)}</div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3"><div><p className="text-xs font-bold uppercase text-slate-400">Valor</p><p className="font-bold">{formatCurrency(deal.data?.estimated_value)}</p></div><div><p className="text-xs font-bold uppercase text-slate-400">Probabilidad</p><p className="font-bold">{deal.data?.probability || 0}%</p></div><div><p className="text-xs font-bold uppercase text-slate-400">Cierre</p><p className="font-bold">{formatDate(deal.data?.expected_close_date)}</p></div></div>
      </CardContent></Card>
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card><CardHeader><h3 className="font-bold">Cotizaciones</h3></CardHeader><CardContent className="space-y-3">{(quotes.data || []).map((quote) => <div key={quote.id} className="flex items-center justify-between rounded bg-slate-50 p-3"><span>{quote.quote_number || quote.id.slice(0, 8)}</span><StatusBadge value={quote.status} /><span>{formatCurrency(quote.total, quote.currency)}</span></div>)}</CardContent></Card>
          <Card><CardHeader><h3 className="font-bold">Actividades</h3></CardHeader><CardContent><ActivityFeed activities={activities.data || []} /></CardContent></Card>
        </div>
        <aside className="space-y-6">
          <Card><CardHeader><h3 className="font-bold">Empresa</h3></CardHeader><CardContent><p className="font-semibold">{company.data?.name}</p><p className="text-sm text-slate-500">{company.data?.industry || company.data?.city}</p></CardContent></Card>
          <Card><CardHeader><h3 className="font-bold">Notas</h3></CardHeader><CardContent><p className="text-sm text-slate-600">{deal.data?.notes || "Sin notas registradas."}</p></CardContent></Card>
        </aside>
      </div>
    </div>
  );
}
