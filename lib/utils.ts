import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPct(n: number, sign = false) {
  const s = sign && n > 0 ? "+" : "";
  return `${s}${n.toFixed(1)}%`;
}

export function relativeDay(iso: string) {
  const then = new Date(iso + "T00:00:00Z").getTime();
  const now = new Date("2026-05-21T00:00:00Z").getTime();
  const days = Math.round((now - then) / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  return `${days}d ago`;
}
