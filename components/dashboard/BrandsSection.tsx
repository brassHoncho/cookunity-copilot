import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Trophy, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { data, leaderboard, brandSparkline } from "@/lib/data";
import { ENGINES, ENGINE_LABEL } from "@/lib/types";
import { Sparkline } from "./Sparkline";
import { OpenChatButton } from "@/components/chat/OpenChatButton";

export function BrandsSection() {
  const overall = leaderboard("all");
  return (
    <Card className="p-5 fade-up" id="brands">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight">All Chef Brands</h2>
          <p className="text-xs text-zinc-500 mt-1">
            {data.brands.length} chefs · engagement across {ENGINES.length} growth touchpoints · 30-day trends
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {overall.map((row, i) => {
          const spark = brandSparkline(row.brand.id);
          const perEngine = ENGINES.map((e) => {
            const lb = leaderboard(e);
            const r = lb.find((x) => x.brand.id === row.brand.id)!;
            return { engine: e, sov: r.sov, delta: r.delta, rank: lb.findIndex((x) => x.brand.id === row.brand.id) + 1 };
          });

          return (
            <div
              key={row.brand.id}
              className={
                "rounded-lg border p-4 " +
                (row.brand.isOurs
                  ? "border-indigo-800/50 bg-indigo-950/20"
                  : "border-zinc-800/60 bg-zinc-900/30")
              }
            >
              <div className="grid grid-cols-12 gap-4 items-center">
                {/* Brand identity */}
                <div className="col-span-12 md:col-span-3 flex items-center gap-2.5">
                  <span className="text-xs text-zinc-500 tabular-nums w-4">{i + 1}</span>
                  <span className="h-3 w-3 rounded-full shrink-0" style={{ background: row.brand.color }} />
                  <div className="min-w-0">
                    <div className={"text-sm font-medium truncate " + (row.brand.isOurs ? "text-indigo-200" : "text-zinc-100")}>
                      {row.brand.name}
                    </div>
                    {row.brand.isOurs && (
                      <Badge variant="accent" className="mt-0.5">
                        <Trophy className="h-2.5 w-2.5" />
                        You
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Overall SOV */}
                <div className="col-span-4 md:col-span-2">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">Engagement share</div>
                  <div className="text-lg font-semibold tabular-nums text-zinc-100">{row.sov.toFixed(1)}%</div>
                  <div className={
                    "text-[11px] flex items-center gap-0.5 tabular-nums " +
                    (row.delta >= 0.2 ? "text-emerald-400" : row.delta <= -0.2 ? "text-rose-400" : "text-zinc-500")
                  }>
                    {row.delta >= 0.2 ? <TrendingUp className="h-3 w-3" /> : row.delta <= -0.2 ? <TrendingDown className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                    {Math.abs(row.delta).toFixed(1)} 7d
                  </div>
                </div>

                {/* Sparkline */}
                <div className="col-span-8 md:col-span-3">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">30-day trend</div>
                  <Sparkline data={spark} color={row.brand.color} height={36} strokeWidth={1.8} />
                </div>

                {/* Per-engine ranks */}
                <div className="col-span-12 md:col-span-4">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Per-touchpoint share</div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {perEngine.map((p) => (
                      <div key={p.engine} className="rounded border border-zinc-800 bg-zinc-950/60 px-1.5 py-1 text-center">
                        <div className="text-[9px] text-zinc-500 truncate">{ENGINE_LABEL[p.engine]}</div>
                        <div className="text-xs font-semibold text-zinc-100 tabular-nums">#{p.rank}</div>
                        <div className="text-[10px] text-zinc-500 tabular-nums">{p.sov.toFixed(1)}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-zinc-800/60 flex items-center justify-between">
                <span className="text-[11px] text-zinc-500">
                  Color · <span style={{ color: row.brand.color }}>{row.brand.color}</span>
                </span>
                <OpenChatButton
                  variant="ghost"
                  prompt={
                    row.brand.isOurs
                      ? `Give me the full picture on ${row.brand.name} — current state, key risks, next-best action.`
                      : `Compare Rick Bayless to ${row.brand.name} across all growth touchpoints.`
                  }
                >
                  Ask about {row.brand.name.split(" ")[0]} →
                </OpenChatButton>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
