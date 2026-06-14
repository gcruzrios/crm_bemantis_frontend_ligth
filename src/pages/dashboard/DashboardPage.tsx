import { Card, CardContent, CardHeader } from "../../components/ui/card";
import { StatusBadge } from "../../components/common/StatusBadge";
import { useDashboard, useDeals, useQuotes } from "../../hooks/useResources";
import { formatCurrency, formatDate } from "../../lib/utils";

const stages = [
  { key: "prospecto", label: "Prospecto" },
  { key: "calificado", label: "Calificado" },
  { key: "propuesta", label: "Propuesta" },
  { key: "negociacion", label: "Negociacion" },
  { key: "ganado", label: "Ganado" },
  { key: "perdido", label: "Perdido" },
];

function getNumber(source: Record<string, unknown> | undefined, keys: string[]) {
  const value = keys.map((key) => source?.[key]).find((item) => item !== undefined);
  return Number(value ?? 0);
}

export function DashboardPage() {
  const { summary, pipeline } = useDashboard();
  const deals = useDeals();
  const quotes = useQuotes();
  const summaryData = summary.data;
  const pipelineData = pipeline.data || [];
  const stageCards = stages.map((stage) => {
    const stageDeals = (deals.data || []).filter((deal) => deal.stage === stage.key);
    const source = pipelineData.find((item) => String(item.stage || item.name || "").toLowerCase() === stage.key);
    return {
      ...stage,
      count: stageDeals.length || getNumber(source, ["count", "deals", "quantity", "cantidad"]),
      value: stageDeals.reduce((sum, deal) => sum + Number(deal.estimated_value || 0), 0) || getNumber(source, ["value", "total", "amount", "monto"]),
    };
  });
  const activeDeals = (deals.data || []).filter((deal) => !["ganado", "perdido"].includes(deal.stage));
  const wonDeals = (deals.data || []).filter((deal) => deal.stage === "ganado");
  const closedDeals = (deals.data || []).filter((deal) => ["ganado", "perdido"].includes(deal.stage));
  const pipelineTotal = activeDeals.reduce((sum, deal) => sum + Number(deal.estimated_value || 0), 0);
  const closeRate = closedDeals.length ? Math.round((wonDeals.length / closedDeals.length) * 100) : 0;
  const latestQuotes = [...(quotes.data || [])]
    .sort((a, b) => {
      const aNumber = Number((a.quote_number || "").match(/\d+/g)?.join("") || 0);
      const bNumber = Number((b.quote_number || "").match(/\d+/g)?.join("") || 0);
      if (aNumber !== bNumber) return bNumber - aNumber;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    })
    .slice(0, 8);

  const kpis = [
    ["Pipeline Total", formatCurrency(pipelineTotal || getNumber(summaryData, ["pipeline_total", "pipelineTotal", "total_pipeline"]))],
    ["Deals Activos", (activeDeals.length || getNumber(summaryData, ["active_deals", "activeDeals", "deals_activos"])).toString()],
    ["Tasa de Cierre", `${closeRate || getNumber(summaryData, ["close_rate", "closeRate", "tasa_cierre"])}%`],
    ["Cotizaciones Pendientes", getNumber(summaryData, ["pending_quotes", "pendingQuotes", "cotizaciones_pendientes"]).toString()],
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Dashboard</h2>
        <p className="text-sm font-medium text-slate-500">Resumen comercial, pipeline y ultimas cotizaciones.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(([label, value]) => (
          <Card key={label}><CardContent><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-2 text-2xl font-extrabold text-slate-900">{value}</p></CardContent></Card>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
        <Card>
          <CardHeader><h3 className="font-bold">Pipeline por etapa</h3></CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {stageCards.map((stage) => (
                <div key={stage.key} className="rounded border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-900">{stage.label}</p>
                  <p className="mt-2 text-xl font-extrabold text-blue-700">{formatCurrency(stage.value)}</p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{stage.count} deals</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><h3 className="font-bold">Ultimas 8 cotizaciones</h3></CardHeader>
          <CardContent className="space-y-3">
            {latestQuotes.length ? latestQuotes.map((quote) => (
              <div key={quote.id} className="grid grid-cols-[1fr_auto] gap-3 rounded border border-slate-200 p-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-slate-900">{quote.quote_number || quote.id.slice(0, 8)}</p>
                    <StatusBadge value={quote.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">Vence {formatDate(quote.valid_until)}</p>
                </div>
                <p className="text-right font-extrabold text-blue-700">{formatCurrency(quote.total, quote.currency)}</p>
              </div>
            )) : <p className="text-sm text-slate-500">Sin cotizaciones registradas.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
