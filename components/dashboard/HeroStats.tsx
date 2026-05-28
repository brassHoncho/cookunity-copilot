import { TrendingUp, TrendingDown, Trophy, Link2, Target } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { heroStats, brandSparkline } from "@/lib/data";
import { formatPct } from "@/lib/utils";
import { Sparkline } from "./Sparkline";

const s = heroStats("rick-bayless");
const ourSpark = brandSparkline("rick-bayless");
const positiveSpark = ourSpark.slice().reverse().map((d, i) => ({ v: d.v + (i * 0.1) }));

const stats = [
  {
    label: "Network Share (Flagship)",
    value: `${s.sov.toFixed(1)}%`,
    sub: "Rick Bayless · avg across 4 touchpoints",
    icon: Target,
    delta: null as null | number,
    spark: ourSpark,
    sparkColor: "#6366f1",
  },
  {
    label: "7-day change",
    value: formatPct(s.delta, true),
    sub: "vs. previous 7d",
    icon: s.delta >= 0 ? TrendingUp : TrendingDown,
    delta: s.delta,
    spark: ourSpark.slice(-14),
    sparkColor: s.delta >= 0 ? "#6366f1" : "#f43f5e",
  },
  {
    label: "Network Rank",
    value: `#${s.rank}`,
    sub: "of 40 chef brands",
    icon: Trophy,
    delta: null,
    spark: null,
    sparkColor: "#a1a1aa",
  },
  {
    label: "Briefs Handled",
    value: `${s.citations}`,
    sub: "growth-team inquiries, trailing 7d",
    icon: Link2,
    delta: null,
    spark: positiveSpark,
    sparkColor: "#a78bfa",
  },
];

export function HeroStats() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        const isPositiveDelta = stat.delta !== null && stat.delta >= 0;
        const isNegativeDelta = stat.delta !== null && stat.delta < 0;
        return (
          <Card key={stat.label} className={`p-5 fade-up fade-up-${i + 1}`}>
            <div className="flex items-start justify-between">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-medium">
                  {stat.label}
                </div>
                <div className={
                  "mt-2 text-3xl font-semibold tracking-tight tabular-nums " +
                  (isNegativeDelta ? "text-rose-300" : isPositiveDelta ? "text-emerald-300" : "text-zinc-100")
                }>
                  {stat.value}
                </div>
                <div className="mt-1 text-[11px] text-zinc-500">{stat.sub}</div>
              </div>
              <div className={
                "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 " +
                (isNegativeDelta
                  ? "bg-rose-950/60 text-rose-400 border border-rose-900/40"
                  : isPositiveDelta
                  ? "bg-emerald-950/60 text-emerald-400 border border-emerald-900/40"
                  : "bg-zinc-900 text-zinc-400 border border-zinc-800")
              }>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            {stat.spark && (
              <div className="mt-3 -mx-1 opacity-70">
                <Sparkline data={stat.spark} color={stat.sparkColor} height={24} strokeWidth={1.5} />
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
