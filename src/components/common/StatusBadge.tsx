import { cn } from "../../lib/utils";

const colors: Record<string, string> = {
  prospecto: "bg-slate-100 text-slate-700",
  calificado: "bg-blue-100 text-blue-700",
  propuesta: "bg-violet-100 text-violet-700",
  negociacion: "bg-amber-100 text-amber-700",
  ganado: "bg-emerald-100 text-emerald-700",
  perdido: "bg-red-100 text-red-700",
  borrador: "bg-gray-100 text-gray-600",
  enviada: "bg-blue-100 text-blue-700",
  aceptada: "bg-emerald-100 text-emerald-700",
  rechazada: "bg-red-100 text-red-700",
  expirada: "bg-orange-100 text-orange-700",
  activo: "bg-emerald-100 text-emerald-700",
  inactivo: "bg-slate-100 text-slate-600",
};

export function StatusBadge({ value, className }: { value?: string | null; className?: string }) {
  const label = value || "sin estado";
  return <span className={cn("inline-flex rounded-full px-2 py-1 text-xs font-semibold capitalize", colors[label] || colors.borrador, className)}>{label.replace("_", " ")}</span>;
}
