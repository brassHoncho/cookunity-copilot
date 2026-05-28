import { cn } from "@/lib/utils";

type Variant = "default" | "accent" | "danger" | "warn" | "muted";
const styles: Record<Variant, string> = {
  default: "bg-zinc-800/60 text-zinc-200 border-zinc-700",
  accent:  "bg-emerald-900/40 text-emerald-300 border-emerald-700/50",
  danger:  "bg-rose-900/30 text-rose-300 border-rose-700/40",
  warn:    "bg-amber-900/30 text-amber-300 border-amber-700/40",
  muted:   "bg-zinc-900 text-zinc-500 border-zinc-800",
};

export function Badge({
  variant = "default",
  className,
  children,
}: {
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
