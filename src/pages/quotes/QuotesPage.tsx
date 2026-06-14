import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Edit, Eye, FileDown, Plus, X } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Select } from "../../components/ui/input";
import { Card, CardContent } from "../../components/ui/card";
import { DataTable } from "../../components/common/DataTable";
import { StatusBadge } from "../../components/common/StatusBadge";
import { companiesApi, dealsApi, quotesApi } from "../../api/resources";
import { useQuotes } from "../../hooks/useResources";
import type { Quote } from "../../types";
import { formatCurrency, formatDate } from "../../lib/utils";
import { generateQuotePdf, quotePdfFileName } from "../../lib/quotePdf";

export function QuotesPage() {
  const quotes = useQuotes();
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const sortedQuotes = [...(quotes.data || [])].sort((a, b) => {
    const aNumber = Number((a.quote_number || "").match(/\d+/g)?.join("") || 0);
    const bNumber = Number((b.quote_number || "").match(/\d+/g)?.join("") || 0);
    if (aNumber !== bNumber) return bNumber - aNumber;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-2xl font-extrabold">Cotizaciones</h2><p className="text-sm text-slate-500">Borradores, enviadas y aprobadas.</p></div>
        <Link to="/quotes/new"><Button><Plus size={18} /> Nueva Cotizacion</Button></Link>
      </div>
      <Card><CardContent className="grid gap-3 md:grid-cols-3"><Select><option>Status</option></Select><Select><option>Rango de fechas</option></Select><Select><option>Vendedor</option></Select></CardContent></Card>
      <DataTable<Quote>
        data={sortedQuotes}
        loading={quotes.isLoading}
        columns={[
          { key: "number", header: "Numero", render: (row) => row.quote_number || row.id.slice(0, 8) },
          { key: "deal", header: "Deal", render: (row) => row.deal_id.slice(0, 8) },
          { key: "total", header: "Total", render: (row) => formatCurrency(row.total, row.currency) },
          { key: "status", header: "Status", render: (row) => <StatusBadge value={row.status} /> },
          { key: "sent", header: "Envio", render: (row) => formatDate(row.sent_at) },
          { key: "valid", header: "Vence", render: (row) => formatDate(row.valid_until) },
          { key: "actions", header: "Acciones", render: (row) => <Button className="h-8 bg-slate-900 px-3" onClick={() => setSelectedQuote(row)}><Eye size={16} /> Vista detalle</Button> },
        ]}
      />
      <QuoteDetailModal quote={selectedQuote} onClose={() => setSelectedQuote(null)} />
    </div>
  );
}

function QuoteDetailModal({ quote, onClose }: { quote: Quote | null; onClose: () => void }) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const detail = useQuery({
    queryKey: ["quote", quote?.id],
    queryFn: () => quotesApi.get(quote!.id),
    enabled: Boolean(quote?.id),
  });
  const currentQuote = detail.data || quote;
  const quoteDeal = useQuery({
    queryKey: ["deal", currentQuote?.deal_id],
    queryFn: () => dealsApi.get(currentQuote!.deal_id),
    enabled: Boolean(currentQuote?.deal_id),
  });
  const dealCompany = useQuery({
    queryKey: ["company", quoteDeal.data?.company_id],
    queryFn: () => companiesApi.get(quoteDeal.data!.company_id),
    enabled: Boolean(quoteDeal.data?.company_id),
  });

  useEffect(() => {
    let nextUrl: string | null = null;
    setPdfUrl(null);

    async function buildPreview() {
      if (!currentQuote) return;
      setIsGenerating(true);
      try {
        const blob = await generateQuotePdf(currentQuote);
        nextUrl = URL.createObjectURL(blob);
        setPdfUrl(nextUrl);
      } finally {
        setIsGenerating(false);
      }
    }

    buildPreview();
    return () => {
      if (nextUrl) URL.revokeObjectURL(nextUrl);
    };
  }, [currentQuote]);

  if (!quote || !currentQuote) return null;

  const activeQuote = currentQuote;

  async function downloadPdf() {
    const blob = await generateQuotePdf(activeQuote);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = quotePdfFileName(activeQuote);
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function openPdfPreview() {
    if (pdfUrl) {
      window.open(pdfUrl, "_blank", "noopener,noreferrer");
      return;
    }
    const blob = await generateQuotePdf(activeQuote);
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/30 p-4 backdrop-blur">
      <div className="w-full max-w-5xl rounded border border-slate-200 bg-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-blue-600">Vista detalle de Cotizacion</p>
            <h3 className="text-xl font-extrabold">{currentQuote.quote_number || currentQuote.id.slice(0, 8)}</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/quotes/$id/edit" params={{ id: activeQuote.id }}>
              <Button className="bg-slate-900"><Edit size={16} /> Editar cotizacion</Button>
            </Link>
            <Button className="bg-slate-900" onClick={openPdfPreview} disabled={isGenerating}><Eye size={16} /> Vista previa</Button>
            <Button onClick={downloadPdf} disabled={isGenerating}><FileDown size={16} /> Generar PDF</Button>
            <Button className="h-10 w-10 bg-slate-200 px-0 text-slate-900 hover:bg-slate-300" onClick={onClose} aria-label="Cerrar"><X size={18} /></Button>
          </div>
        </div>

        <div className="border-b border-slate-100 p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            <DetailItem label="Estado" value={<StatusBadge value={currentQuote.status} />} />
            <DetailItem label="Deal" value={quoteDeal.data?.title || currentQuote.deal_id.slice(0, 8)} />
            <DetailItem label="Cliente / Empresa" value={dealCompany.data?.name || quoteDeal.data?.company_id.slice(0, 8) || "Sin empresa"} />
            <DetailItem label="Creada" value={formatDate(currentQuote.created_at)} />
            <DetailItem label="Enviada" value={formatDate(currentQuote.sent_at)} />
            <DetailItem label="Vence" value={formatDate(currentQuote.valid_until)} />
            <DetailItem label="Moneda" value={currentQuote.currency} />
          </div>
        </div>

        <div className="grid gap-0 lg:grid-cols-[360px_1fr]">
          <div className="space-y-5 border-b border-slate-100 p-5 lg:border-b-0 lg:border-r">
            <div className="rounded border border-slate-200">
              <div className="grid grid-cols-2 gap-2 border-b border-slate-100 p-3 text-sm">
                <span className="text-slate-500">Subtotal</span>
                <span className="text-right font-semibold">{formatCurrency(currentQuote.subtotal, currentQuote.currency)}</span>
                <span className="text-slate-500">Impuesto</span>
                <span className="text-right font-semibold">{currentQuote.tax_rate}%</span>
                <span className="text-slate-500">Total</span>
                <span className="text-right text-lg font-extrabold text-blue-700">{formatCurrency(currentQuote.total, currentQuote.currency)}</span>
              </div>
              <div className="p-3 text-sm text-slate-600">{currentQuote.notes || "Sin notas adicionales."}</div>
            </div>

            <div>
              <h4 className="font-bold">Lineas de cotizacion</h4>
              <div className="mt-3 space-y-2">
                {currentQuote.items?.length ? currentQuote.items.map((item, index) => (
                  <div key={item.id || index} className="rounded border border-slate-200 p-3 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="font-semibold text-slate-900">{item.description}</span>
                      <span className="font-bold">{formatCurrency(item.line_total ?? Number(item.quantity) * Number(item.unit_price), currentQuote.currency)}</span>
                    </div>
                    <p className="mt-1 text-slate-500">{item.quantity} x {formatCurrency(item.unit_price, currentQuote.currency)}</p>
                  </div>
                )) : <p className="text-sm text-slate-500">Sin lineas registradas.</p>}
              </div>
            </div>
          </div>

          <div className="min-h-[620px] bg-slate-100 p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h4 className="font-bold">Vista Previa de la Cotizacion</h4>
              {detail.isFetching || isGenerating ? <span className="text-sm text-slate-500">Generando PDF...</span> : null}
            </div>
            {pdfUrl ? (
              <iframe title="Vista previa de cotizacion" src={pdfUrl} className="h-[720px] w-full rounded border border-slate-200 bg-white" />
            ) : (
              <div className="grid h-[720px] place-items-center rounded border border-slate-200 bg-white text-sm text-slate-500">Preparando vista previa...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded border border-slate-200 p-3">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <div className="mt-1 text-sm font-semibold text-slate-900">{value}</div>
    </div>
  );
}
