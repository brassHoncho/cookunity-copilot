"use client";

import { AlertTriangle, TrendingUp, Info } from "lucide-react";
import { ENGINE_LABEL, type Engine, type AlertSeverity } from "@/lib/types";

const ICONS = { high: AlertTriangle, medium: TrendingUp, info: Info };
const TONE = {
  high:   "text-rose-400 bg-rose-950/40 border-rose-900/40",
  medium: "text-amber-400 bg-amber-950/40 border-amber-900/40",
  info:   "text-sky-400 bg-sky-950/40 border-sky-900/40",
};

type Alert = {
  id: string;
  severity: AlertSeverity;
  title: string;
  detail: string;
  engine: Engine | null;
  brandName: string | null;
  createdAt: string;
};

export function ChatAlerts({ title, alerts }: { title: string; alerts: Alert[] }) {
  return (
    <div className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 space-y-2">
      <div className="text-xs font-medium text-zinc-200 capitalize">{title}</div>
      {alerts.map((a) => {
        const Icon = ICONS[a.severity];
        return (
          <div key={a.id} className="flex gap-2.5 rounded-md border border-zinc-800/60 bg-zinc-900/40 p-2.5">
            <div className={"h-7 w-7 rounded-md flex items-center justify-center border shrink-0 " + TONE[a.severity]}>
              <Icon className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-zinc-100">{a.title}</span>
                {a.engine && <span className="text-[10px] text-zinc-500">· {ENGINE_LABEL[a.engine]}</span>}
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">{a.detail}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
