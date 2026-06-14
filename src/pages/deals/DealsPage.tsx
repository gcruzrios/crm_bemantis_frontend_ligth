import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Card, CardContent } from "../../components/ui/card";
import { useDeals, useUpdateDealStage } from "../../hooks/useResources";
import type { Deal, DealStage } from "../../types";
import { formatCurrency, formatDate } from "../../lib/utils";

const stages: DealStage[] = ["prospecto", "calificado", "propuesta", "negociacion", "ganado", "perdido"];

export function DealsPage() {
  const [q, setQ] = useState("");
  const deals = useDeals({ q });
  const updateStage = useUpdateDealStage();
  const navigate = useNavigate();

  async function moveDeal(deal: Deal, stage: DealStage) {
    if (deal.stage === stage) return;
    await updateStage.mutateAsync({ id: deal.id, stage });
    toast.success("Etapa actualizada");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-2xl font-extrabold">Pipeline</h2><p className="text-sm text-slate-500">Kanban de oportunidades comerciales.</p></div>
        <Button><Plus size={18} /> Nuevo Deal</Button>
      </div>
      <Card><CardContent className="grid gap-3 md:grid-cols-3"><Input placeholder="Buscar deal" value={q} onChange={(e) => setQ(e.target.value)} /><Input placeholder="Vendedor" /><div /></CardContent></Card>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {stages.map((stage) => {
          const stageDeals = (deals.data || []).filter((deal) => deal.stage === stage);
          const total = stageDeals.reduce((sum, deal) => sum + Number(deal.estimated_value || 0), 0);
          return (
            <section
              key={stage}
              className="min-h-[520px] w-72 flex-none rounded border border-slate-200 bg-slate-50"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                const id = event.dataTransfer.getData("deal-id");
                const deal = deals.data?.find((item) => item.id === id);
                if (deal) moveDeal(deal, stage);
              }}
            >
              <div className="border-b border-slate-200 p-4">
                <div className="flex items-center justify-between"><h3 className="font-bold capitalize">{stage}</h3><span className="rounded-full bg-white px-2 py-1 text-xs font-bold">{stageDeals.length}</span></div>
                <p className="mt-1 text-sm text-slate-500">{formatCurrency(total)}</p>
              </div>
              <div className="space-y-3 p-3">
                {stageDeals.map((deal) => (
                  <article
                    key={deal.id}
                    draggable
                    onDragStart={(event) => event.dataTransfer.setData("deal-id", deal.id)}
                    onClick={() => navigate({ to: "/deals/$id", params: { id: deal.id } })}
                    className="cursor-pointer rounded border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-200"
                  >
                    <p className="font-bold text-slate-900">{deal.title}</p>
                    <div className="mt-3 flex items-center justify-between text-sm text-slate-500"><span>{formatCurrency(deal.estimated_value)}</span><span>{deal.probability || 0}%</span></div>
                    <p className="mt-2 text-xs text-slate-400">Cierre: {formatDate(deal.expected_close_date)}</p>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
