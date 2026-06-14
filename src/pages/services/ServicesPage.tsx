import { useState } from "react";
import { Edit, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input, Textarea } from "../../components/ui/input";
import { StatusBadge } from "../../components/common/StatusBadge";
import { servicesApi } from "../../api/resources";
import { useServices } from "../../hooks/useResources";
import { formatCurrency } from "../../lib/utils";
import type { Service } from "../../types";

type ServiceForm = {
  name: string;
  description: string;
  default_price: string;
  unit: string;
};

const emptyForm: ServiceForm = { name: "", description: "", default_price: "", unit: "" };

export function ServicesPage() {
  const services = useServices();
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  async function toggle(id: string, is_active: boolean) {
    await servicesApi.update(id, { is_active: !is_active });
    toast.success("Servicio actualizado");
    services.refetch();
  }

  async function remove(service: Service) {
    if (!confirm(`Borrar el servicio "${service.name}"?`)) return;
    await servicesApi.remove(service.id);
    toast.success("Servicio borrado");
    services.refetch();
  }

  function openCreate() {
    setEditingService(null);
    setIsFormOpen(true);
  }

  function openEdit(service: Service) {
    setEditingService(service);
    setIsFormOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-2xl font-extrabold">Catalogo de Servicios</h2><p className="text-sm text-slate-500">Items reutilizables para cotizaciones.</p></div>
        <Button onClick={openCreate}><Plus size={18} /> Agregar Nuevo Servicio</Button>
      </div>
      <Card><CardContent><Input placeholder="Buscar servicio" /></CardContent></Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(services.data || []).map((service) => (
          <Card key={service.id}>
            <CardContent className="space-y-3">
              <div className="flex items-start justify-between gap-3"><div><h3 className="font-bold">{service.name}</h3><p className="text-sm text-slate-500">{service.description || service.unit}</p></div><StatusBadge value={service.is_active ? "activo" : "inactivo"} /></div>
              <p className="text-2xl font-extrabold">{formatCurrency(service.default_price)}</p>
              <div className="grid grid-cols-3 gap-2">
                <Button className="bg-slate-900 px-3 hover:bg-slate-700" onClick={() => toggle(service.id, service.is_active)}>{service.is_active ? "Desactivar" : "Activar"}</Button>
                <Button className="bg-blue-600 px-3" onClick={() => openEdit(service)}><Edit size={16} /> Editar</Button>
                <Button className="bg-red-600 px-3 hover:bg-red-700" onClick={() => remove(service)}><Trash2 size={16} /> Borrar</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {isFormOpen ? (
        <ServiceFormModal
          service={editingService}
          onClose={() => setIsFormOpen(false)}
          onSaved={() => {
            setIsFormOpen(false);
            services.refetch();
          }}
        />
      ) : null}
    </div>
  );
}

function ServiceFormModal({ service, onClose, onSaved }: { service: Service | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<ServiceForm>({
    name: service?.name || "",
    description: service?.description || "",
    default_price: service?.default_price || "",
    unit: service?.unit || "",
  });

  async function save() {
    const payload = {
      name: form.name,
      description: form.description || null,
      default_price: form.default_price || null,
      unit: form.unit || null,
      is_active: service?.is_active ?? true,
    };

    if (service) await servicesApi.update(service.id, payload);
    else await servicesApi.create(payload);
    toast.success(service ? "Servicio actualizado" : "Servicio creado");
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/30 p-4 backdrop-blur">
      <Card className="mt-10 w-full max-w-xl">
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <h3 className="font-bold">{service ? "Editar servicio" : "Agregar Nuevo Servicio"}</h3>
          <Button className="h-10 w-10 bg-slate-200 px-0 text-slate-900 hover:bg-slate-300" onClick={onClose} aria-label="Cerrar"><X size={18} /></Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field label="Nombre"><Input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></Field>
          <Field label="Descripcion"><Textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Precio"><Input type="number" value={form.default_price} onChange={(event) => setForm((current) => ({ ...current, default_price: event.target.value }))} /></Field>
            <Field label="Unidad"><Input value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} /></Field>
          </div>
          <div className="flex justify-end gap-2">
            <Button className="bg-slate-200 text-slate-900 hover:bg-slate-300" onClick={onClose}>Cancelar</Button>
            <Button onClick={save} disabled={!form.name.trim()}>{service ? "Guardar cambios" : "Crear servicio"}</Button>
          </div>
        </CardContent>
      </Card>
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
