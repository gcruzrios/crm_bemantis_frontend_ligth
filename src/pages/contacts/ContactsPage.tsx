import { DataTable } from "../../components/common/DataTable";
import { StatusBadge } from "../../components/common/StatusBadge";
import { useContacts } from "../../hooks/useResources";
import type { Contact } from "../../types";

export function ContactsPage() {
  const contacts = useContacts();
  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-extrabold">Contactos</h2><p className="text-sm text-slate-500">Personas asociadas a empresas.</p></div>
      <DataTable<Contact>
        data={contacts.data}
        loading={contacts.isLoading}
        columns={[
          { key: "name", header: "Nombre", render: (row) => <span className="font-semibold">{row.first_name} {row.last_name}</span> },
          { key: "email", header: "Email", render: (row) => row.email || "-" },
          { key: "phone", header: "Telefono", render: (row) => row.phone || "-" },
          { key: "role", header: "Cargo", render: (row) => row.role || "-" },
          { key: "primary", header: "Principal", render: (row) => row.is_primary ? <StatusBadge value="activo" /> : "-" },
        ]}
      />
    </div>
  );
}
