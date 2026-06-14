import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "../../components/ui/button";
import { Input, Select, Textarea } from "../../components/ui/input";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import { quotesApi } from "../../api/resources";
import { useCompanies, useDeals, useQuoteMaybe, useServices } from "./quoteHooks";
import { formatCurrency } from "../../lib/utils";

type Item = { description: string; quantity: number; unit_price: number; service_id: string | null };
type Header = { deal_id: string; valid_until: string; currency: string; notes: string };

const emptyItem: Item = { description: "", quantity: 1, unit_price: 0, service_id: null };
const emptyHeader: Header = { deal_id: "", valid_until: "", currency: "USD", notes: "" };

export function QuoteEditorPage() {
  const params = useParams({ strict: false }) as { id?: string };
  const navigate = useNavigate();
  const deals = useDeals();
  const companies = useCompanies();
  const services = useServices();
  const quote = useQuoteMaybe(params.id);
  const [header, setHeader] = useState<Header>(emptyHeader);
  const [items, setItems] = useState<Item[]>([emptyItem]);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const subtotal = items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unit_price), 0);
  const tax = subtotal * 0.13;
  const total = subtotal + tax;
  const selectedDeal = useMemo(() => deals.data?.find((deal) => deal.id === header.deal_id), [deals.data, header.deal_id]);
  const selectedCompany = useMemo(() => companies.data?.find((company) => company.id === selectedDeal?.company_id), [companies.data, selectedDeal?.company_id]);

  useEffect(() => {
    if (!quote.data) return;
    setHeader({
      deal_id: quote.data.deal_id,
      valid_until: quote.data.valid_until || "",
      currency: quote.data.currency || "USD",
      notes: quote.data.notes || "",
    });
    setItems(
      quote.data.items?.length
        ? quote.data.items.map((item) => ({
          description: item.description,
          quantity: Number(item.quantity) || 1,
          unit_price: Number(item.unit_price) || 0,
          service_id: item.service_id,
        }))
        : [emptyItem],
    );
  }, [quote.data]);

  useEffect(() => {
    if (params.id || header.deal_id || !deals.data?.[0]) return;
    setHeader((current) => ({ ...current, deal_id: deals.data[0].id }));
  }, [deals.data, header.deal_id, params.id]);

  async function save(send = false) {
    const payload = { ...header, tax_rate: "13.0", items };
    const saved = params.id ? await quotesApi.update(params.id, payload) : await quotesApi.create(payload);
    if (send) await quotesApi.send(saved.id);
    toast.success(send ? "Cotizacion enviada" : "Borrador guardado");
    navigate({ to: "/quotes" });
  }

  function addSelectedService() {
    const service = services.data?.find((item) => item.id === selectedServiceId);
    if (!service) return;

    setItems((rows) => [
      ...rows,
      {
        description: service.name,
        quantity: 1,
        unit_price: Number(service.default_price || 0),
        service_id: service.id,
      },
    ]);
    setSelectedServiceId("");
  }

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-extrabold">{params.id ? "Editar Cotizacion" : "Nueva Cotizacion"}</h2><p className="text-sm text-slate-500">Lineas, impuestos y preview.</p></div>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <form id="quote-form" className="space-y-6">
          <Card><CardHeader><h3 className="font-bold">Encabezado</h3></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2"><Field label="Deal"><Select name="deal_id" value={header.deal_id} onChange={(e) => setHeader((current) => ({ ...current, deal_id: e.target.value }))}>{deals.data?.map((deal) => <option key={deal.id} value={deal.id}>{deal.title}</option>)}</Select></Field><Field label="Cliente / Empresa"><Input value={selectedCompany?.name || selectedDeal?.company_id || "Sin empresa"} readOnly className="bg-slate-50 text-slate-600" /></Field><Field label="Vence"><Input name="valid_until" type="date" value={header.valid_until} onChange={(e) => setHeader((current) => ({ ...current, valid_until: e.target.value }))} /></Field><Field label="Moneda"><Input name="currency" value={header.currency} onChange={(e) => setHeader((current) => ({ ...current, currency: e.target.value }))} /></Field><div className="sm:col-span-2"><Field label="Notas"><Textarea name="notes" placeholder="Notas y terminos" value={header.notes} onChange={(e) => setHeader((current) => ({ ...current, notes: e.target.value }))} /></Field></div></CardContent></Card>
          <Card><CardHeader><h3 className="font-bold">Lineas</h3></CardHeader><CardContent className="space-y-3">
            {items.map((item, index) => (
              <div key={index} className="grid gap-2 md:grid-cols-[1fr_100px_120px_44px]">
                <Input placeholder="Descripcion" value={item.description} onChange={(e) => setItems((rows) => rows.map((row, i) => i === index ? { ...row, description: e.target.value } : row))} />
                <Input type="number" value={item.quantity} onChange={(e) => setItems((rows) => rows.map((row, i) => i === index ? { ...row, quantity: Number(e.target.value) } : row))} />
                <Input type="number" value={item.unit_price} onChange={(e) => setItems((rows) => rows.map((row, i) => i === index ? { ...row, unit_price: Number(e.target.value) } : row))} />
                <Button type="button" className="bg-slate-200 text-slate-900 hover:bg-slate-300" onClick={() => setItems((rows) => rows.filter((_, i) => i !== index))}>X</Button>
              </div>
            ))}
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <Select value={selectedServiceId} onChange={(e) => setSelectedServiceId(e.target.value)}>
                <option value="">Seleccione un servicio</option>
                {services.data?.filter((service) => service.is_active).map((service) => (
                  <option key={service.id} value={service.id}>{service.name} - {formatCurrency(service.default_price, header.currency)}</option>
                ))}
              </Select>
              <Button type="button" className="bg-slate-900" onClick={addSelectedService} disabled={!selectedServiceId}>Agregar servicio</Button>
            </div>
          </CardContent></Card>
          <div className="flex justify-end gap-2"><Button type="button" className="bg-slate-900" onClick={() => save(false)}>Guardar borrador</Button><Button type="button" onClick={() => save(true)}>Enviar cotizacion</Button></div>
        </form>
        <Card><CardHeader><h3 className="font-bold">Preview</h3></CardHeader><CardContent className="space-y-3"><div className="rounded bg-slate-50 p-4 text-sm"><p className="text-lg font-extrabold">Cotizacion</p>{items.map((item, index) => <div key={index} className="mt-3 flex justify-between border-b border-slate-200 pb-2"><span>{item.description || "Linea"}</span><span>{formatCurrency(item.quantity * item.unit_price)}</span></div>)}<div className="mt-4 space-y-1 text-right"><p>Subtotal {formatCurrency(subtotal)}</p><p>Impuesto {formatCurrency(tax)}</p><p className="text-xl font-extrabold">Total {formatCurrency(total)}</p></div></div></CardContent></Card>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-1.5">
      <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">{label}</span>
      {children}
    </label>
  );
}
