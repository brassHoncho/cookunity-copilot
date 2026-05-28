"use client";

import { Sparkline } from "@/components/dashboard/Sparkline";
import { ENGINE_LABEL, type Engine } from "@/lib/types";

type Side = { id: string; name: string; color: string; spark: Array<{ v: number }> };
type Engines = Array<{
  engine: Engine;
  a: { sov: number; delta: number; rank: number };
  b: { sov: number; delta: number; rank: number };
}>;

export function ChatCompare({ a, b, perEngine }: { a: Side; b: Side; perEngine: Engines }) {
  return (
    <div className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
      <div className="grid grid-cols-2 gap-3">
        {[a, b].map((side) => (
          <div key={side.id} className="rounded-md border border-zinc-800 bg-zinc-900/40 p-2.5">
            <div className="flex items-center gap-2 mb-1">
              <span className="h-2 w-2 rounded-full" style={{ background: side.color }} />
              <span className="text-xs font-medium text-zinc-200 truncate">{side.name}</span>
            </div>
            <Sparkline data={side.spark} color={side.color} height={32} />
          </div>
        ))}
      </div>

      <table className="w-full text-[11px] mt-3">
        <thead>
          <tr className="text-zinc-500">
            <th className="text-left font-normal pb-1">Engine</th>
            <th className="text-right font-normal pb-1">{a.name}</th>
            <th className="text-right font-normal pb-1">{b.name}</th>
            <th className="text-right font-normal pb-1">Δ</th>
          </tr>
        </thead>
        <tbody>
          {perEngine.map((row) => {
            const diff = row.a.sov - row.b.sov;
            return (
              <tr key={row.engine} className="border-t border-zinc-800/60">
                <td className="py-1 text-zinc-400">{ENGINE_LABEL[row.engine]}</td>
                <td className="py-1 text-right tabular-nums text-zinc-200">
                  {row.a.sov.toFixed(1)}% <span className="text-zinc-600">#{row.a.rank}</span>
                </td>
                <td className="py-1 text-right tabular-nums text-zinc-200">
                  {row.b.sov.toFixed(1)}% <span className="text-zinc-600">#{row.b.rank}</span>
                </td>
                <td className={"py-1 text-right tabular-nums " + (diff > 0 ? "text-emerald-400" : diff < 0 ? "text-rose-400" : "text-zinc-500")}>
                  {diff > 0 ? "+" : ""}{diff.toFixed(1)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
