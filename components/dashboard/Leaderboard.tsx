import { ArrowUp, ArrowDown, Minus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { leaderboard, brandSparkline } from "@/lib/data";
import { Sparkline } from "./Sparkline";

export function Leaderboard() {
  const rows = leaderboard("all");
  const max = Math.max(...rows.map((r) => r.sov));

  return (
    <Card className="p-5 fade-up fade-up-3 h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight">Chef Brand Leaderboard</h2>
          <p className="text-xs text-zinc-500 mt-1">Engagement share across all 4 growth touchpoints · last 24h</p>
        </div>
        <Badge variant="muted">7-day Δ</Badge>
      </div>

      <ol className="space-y-2">
        {rows.map((r, i) => {
          const pct = (r.sov / max) * 100;
          const positive = r.delta >= 0.2;
          const negative = r.delta <= -0.2;
          const spark = brandSparkline(r.brand.id);
          return (
            <li
              key={r.brand.id}
              className={
                "relative rounded-lg border px-3.5 py-2.5 transition-colors " +
                (r.brand.isOurs
                  ? "border-emerald-800/50 bg-emerald-950/20"
                  : "border-zinc-800/60 bg-zinc-900/30 hover:bg-zinc-900/50")
              }
            >
              <div className="flex items-center justify-between gap-3 mb-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-[11px] font-medium text-zinc-500 tabular-nums w-4">
                    {i + 1}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ background: r.brand.color }}
                  />
                  <span className={
                    "text-sm font-medium truncate " +
                    (r.brand.isOurs ? "text-emerald-200" : "text-zinc-200")
                  }>
                    {r.brand.name}
                  </span>
                  {r.brand.isOurs && <Badge variant="accent">You</Badge>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-medium tabular-nums text-zinc-200">
                    {r.sov.toFixed(1)}%
                  </span>
                  <span className={
                    "text-[11px] font-medium tabular-nums flex items-center gap-0.5 w-11 justify-end " +
                    (positive ? "text-emerald-400" : negative ? "text-rose-400" : "text-zinc-500")
                  }>
                    {positive ? <ArrowUp className="h-3 w-3" /> : negative ? <ArrowDown className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                    {Math.abs(r.delta).toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-[1fr_72px] items-center gap-3">
                <div className="h-1 rounded-full bg-zinc-800/80 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: r.brand.color, opacity: r.brand.isOurs ? 1 : 0.55 }}
                  />
                </div>
                <Sparkline data={spark} color={r.brand.color} height={20} strokeWidth={1.25} />
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
