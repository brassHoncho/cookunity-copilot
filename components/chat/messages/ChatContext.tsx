"use client";

import { Globe2 } from "lucide-react";

type Props = {
  ourBrand: string;
  competitors: string[];
  engines: string[];
  currentSov: number;
  sov7dDelta: number;
  rank: number;
  citations: number;
  activeAlerts: number;
  highPriorityAlerts: number;
};

export function ChatContext(p: Props) {
  return (
    <div className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
      <div className="flex items-center gap-2 mb-2 text-xs font-medium text-zinc-200">
        <Globe2 className="h-3.5 w-3.5 text-emerald-400" />
        Workspace context
      </div>
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <Row label="Our brand" value={p.ourBrand} accent />
        <Row label="Rank" value={`#${p.rank} of ${p.competitors.length + 1}`} />
        <Row label="SOV" value={`${p.currentSov.toFixed(1)}%`} />
        <Row label="7-day Δ" value={`${p.sov7dDelta > 0 ? "+" : ""}${p.sov7dDelta.toFixed(1)}pts`} negative={p.sov7dDelta < 0} positive={p.sov7dDelta > 0} />
        <Row label="Citations" value={`${p.citations}`} />
        <Row label="Alerts" value={`${p.activeAlerts} (${p.highPriorityAlerts} high)`} negative={p.highPriorityAlerts > 0} />
      </div>
    </div>
  );
}

function Row({ label, value, accent, positive, negative }: { label: string; value: string; accent?: boolean; positive?: boolean; negative?: boolean }) {
  const color = accent ? "text-emerald-300" : positive ? "text-emerald-300" : negative ? "text-rose-300" : "text-zinc-200";
  return (
    <div className="flex items-center justify-between rounded-md border border-zinc-800/60 bg-zinc-900/40 px-2 py-1.5">
      <span className="text-zinc-500">{label}</span>
      <span className={"font-medium tabular-nums " + color}>{value}</span>
    </div>
  );
}
