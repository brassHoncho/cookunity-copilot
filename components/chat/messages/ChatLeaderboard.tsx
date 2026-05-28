"use client";

import { ArrowUp, ArrowDown, Minus } from "lucide-react";

type Row = {
  brandId: string;
  brandName: string;
  color: string;
  isOurs: boolean;
  sov: number;
  delta: number;
};

export function ChatLeaderboard({ title, rows }: { title: string; rows: Row[] }) {
  const max = Math.max(...rows.map((r) => r.sov), 1);
  return (
    <div className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
      <div className="text-xs font-medium text-zinc-200 mb-2">{title}</div>
      <ol className="space-y-1.5">
        {rows.map((r, i) => {
          const positive = r.delta >= 0.2;
          const negative = r.delta <= -0.2;
          return (
            <li
              key={r.brandId}
              className={
                "flex items-center gap-2 rounded-md px-2 py-1.5 " +
                (r.isOurs ? "bg-emerald-950/30 border border-emerald-900/40" : "bg-zinc-900/40 border border-zinc-800/60")
              }
            >
              <span className="text-[10px] text-zinc-500 tabular-nums w-3">{i + 1}</span>
              <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: r.color }} />
              <span className={"text-xs truncate flex-1 " + (r.isOurs ? "text-emerald-200 font-medium" : "text-zinc-200")}>
                {r.brandName}
              </span>
              <div className="w-12 h-1 rounded-full bg-zinc-800 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${(r.sov / max) * 100}%`, background: r.color }} />
              </div>
              <span className="text-xs tabular-nums text-zinc-200 w-10 text-right">{r.sov.toFixed(1)}%</span>
              <span
                className={
                  "text-[10px] tabular-nums flex items-center gap-0.5 w-10 justify-end " +
                  (positive ? "text-emerald-400" : negative ? "text-rose-400" : "text-zinc-500")
                }
              >
                {positive ? <ArrowUp className="h-2.5 w-2.5" /> : negative ? <ArrowDown className="h-2.5 w-2.5" /> : <Minus className="h-2.5 w-2.5" />}
                {Math.abs(r.delta).toFixed(1)}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
