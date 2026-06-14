import { DataTable } from "../../components/common/DataTable";
import { StatusBadge } from "../../components/common/StatusBadge";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import { Input, Select } from "../../components/ui/input";
import { useUsers } from "../../hooks/useResources";
import type { User } from "../../types";

export function SettingsPage() {
  const users = useUsers();
  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-extrabold">Configuracion</h2><p className="text-sm text-slate-500">Usuarios, preferencias y perfil.</p></div>
      <Card><CardHeader><h3 className="font-bold">Usuarios</h3></CardHeader><CardContent><DataTable<User> data={users.data} loading={users.isLoading} columns={[{ key: "name", header: "Nombre", render: (row) => <span className="font-semibold">{row.name}</span> }, { key: "email", header: "Email", render: (row) => row.email }, { key: "role", header: "Rol", render: (row) => <StatusBadge value={row.role} /> }, { key: "active", header: "Estado", render: (row) => <StatusBadge value={row.is_active ? "activo" : "inactivo"} /> }]} /></CardContent></Card>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardHeader><h3 className="font-bold">Preferencias</h3></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2"><Select defaultValue="USD"><option>USD</option><option>CRC</option></Select><Input defaultValue="13" /><Input className="sm:col-span-2" defaultValue="COT-{YYYY}-{0000}" /></CardContent></Card>
        <Card><CardHeader><h3 className="font-bold">Mi Perfil</h3></CardHeader><CardContent className="grid gap-3"><Input placeholder="Nombre" /><Input placeholder="Email" /><Input type="password" placeholder="Nueva contrasena" /></CardContent></Card>
      </div>
    </div>
  );
}
