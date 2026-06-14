import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../components/ui/button";
import { Input, Select, Textarea } from "../../components/ui/input";
import { Card, CardContent } from "../../components/ui/card";
import { DataTable } from "../../components/common/DataTable";
import { useCompanies } from "../../hooks/useResources";
import { companiesApi } from "../../api/resources";
import type { Company } from "../../types";
import { formatDate } from "../../lib/utils";

export function CompaniesPage() {
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(false);
  const companies = useCompanies(q);
  const navigate = useNavigate();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await companiesApi.create(Object.fromEntries(form.entries()));
    toast.success("Empresa creada");
    setModal(false);
    companies.refetch();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-2xl font-extrabold">Empresas</h2><p className="text-sm text-slate-500">Cuentas y organizaciones del CRM.</p></div>
        <Button onClick={() => setModal(true)}><Plus size={18} /> Nueva Empresa</Button>
      </div>
      <Card><CardContent className="grid gap-3 md:grid-cols-4"><Input placeholder="Buscar por nombre" value={q} onChange={(e) => setQ(e.target.value)} /><Select><option>Industria</option></Select><Select><option>Fuente</option></Select><Select><option>Pais</option></Select></CardContent></Card>
      <DataTable<Company>
        data={companies.data}
        loading={companies.isLoading}
        onRowClick={(row) => navigate({ to: "/companies/$id", params: { id: row.id } })}
        columns={[
          { key: "name", header: "Nombre", render: (row) => <span className="font-semibold">{row.name}</span> },
          { key: "industry", header: "Industria", render: (row) => row.industry || "-" },
          { key: "city", header: "Ciudad", render: (row) => [row.city, row.country].filter(Boolean).join(", ") || "-" },
          { key: "source", header: "Fuente", render: (row) => row.source || "-" },
          { key: "created_at", header: "Fecha", render: (row) => formatDate(row.created_at) },
        ]}
      />
      {modal ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/30 p-4">
          <form onSubmit={submit} className="w-full max-w-xl rounded border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold">Nueva Empresa</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Input name="name" required placeholder="Nombre" />
              <Input name="industry" placeholder="Industria" />
              <Input name="website" placeholder="Sitio web" />
              <Input name="country" placeholder="Pais" />
              <Input name="city" placeholder="Ciudad" />
              <Select name="source"><option value="">Fuente</option><option value="referido">Referido</option><option value="web">Web</option><option value="evento">Evento</option><option value="llamada">Llamada</option><option value="redes_sociales">Redes sociales</option><option value="publicidad">Publicidad</option><option value="otro">Otro</option></Select>
              <Textarea name="notes" className="sm:col-span-2" placeholder="Notas" />
            </div>
            <div className="mt-5 flex justify-end gap-2"><Button type="button" className="bg-slate-200 text-slate-900 hover:bg-slate-300" onClick={() => setModal(false)}>Cancelar</Button><Button>Guardar</Button></div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
