import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Building2, FileText, Kanban, LayoutDashboard, LogOut, Menu, Package, Settings, SquareStack, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { getMe } from "../../api/auth";
import { useAuthStore } from "../../store/auth.store";
import { cn, initials } from "../../lib/utils";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/companies", label: "Empresas", icon: Building2 },
  { to: "/contacts", label: "Contactos", icon: Users },
  { to: "/deals", label: "Pipeline", icon: Kanban },
  { to: "/quotes", label: "Cotizaciones", icon: FileText },
  { to: "/services", label: "Servicios", icon: Package },
  { to: "/settings", label: "Configuracion", icon: Settings },
];

export function AppShell() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { token, user, setUser, logout } = useAuthStore();

  useEffect(() => {
    if (!token || user) return;

    getMe()
      .then(setUser)
      .catch(() => logout());
  }, [logout, setUser, token, user]);

  const navContent = (
    <nav className="space-y-1.5">
      {nav.map((item) => {
        const active = location.pathname.startsWith(item.to);
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              "group flex items-center justify-between gap-2 rounded-md border border-transparent px-2.5 py-2 text-sm font-semibold text-slate-900 hover:bg-indigo-100 hover:text-indigo-600",
              active && "border-indigo-200 bg-indigo-100 text-indigo-600",
            )}
          >
            <Icon className={cn("size-5 flex-none text-slate-300 group-hover:text-indigo-500", active && "text-indigo-500")} />
            <span className="grow">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="mx-auto flex min-h-screen w-full min-w-[320px] flex-col bg-slate-100">
      <header className="z-10 flex flex-none items-center bg-slate-100/95 backdrop-blur">
        <div className="container mx-auto px-4 lg:px-8 xl:max-w-7xl">
          <div className="flex justify-between border-b-2 border-slate-200/50 py-5">
            <Link to="/dashboard" className="group inline-flex items-center gap-2 text-lg font-bold tracking-wide text-slate-700 hover:text-indigo-600">
              <SquareStack className="size-6 rotate-90 text-indigo-500" />
              <span>{import.meta.env.VITE_APP_NAME || "CRM PYMES"}</span>
            </Link>
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-md px-2.5 py-2 text-sm font-semibold text-slate-900 sm:flex">
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-indigo-100 text-xs text-indigo-700">{initials(user?.name)}</span>
                <span>{user?.name || "Usuario"}</span>
              </div>
              <button className="rounded-md p-2 text-slate-600 hover:bg-slate-200" onClick={logout} title="Cerrar sesion"><LogOut size={20} /></button>
              <button className="rounded-md p-2 text-slate-600 hover:bg-slate-200 lg:hidden" onClick={() => setOpen((value) => !value)} title="Menu"><Menu size={22} /></button>
            </div>
          </div>
          {open ? <div className="py-4 lg:hidden">{navContent}</div> : null}
        </div>
      </header>
      <main className="flex max-w-full flex-auto flex-col">
        <div className="container mx-auto grid grid-cols-1 gap-8 p-4 lg:grid-cols-12 lg:p-8 xl:max-w-7xl">
          <aside className="hidden lg:col-span-3 lg:block">{navContent}</aside>
          <section className="min-w-0 lg:col-span-9"><Outlet /></section>
        </div>
      </main>
    </div>
  );
}
