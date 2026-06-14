import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value?: string | number | null, currency = import.meta.env.VITE_DEFAULT_CURRENCY || "USD") {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("es-CR", { style: "currency", currency }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatDate(value?: string | null) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-CR", { dateStyle: "medium" }).format(new Date(value));
}

export function initials(name?: string | null) {
  return (name || "CRM")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
