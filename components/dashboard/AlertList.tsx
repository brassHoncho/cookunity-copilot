import { AlertTriangle, TrendingUp, Info } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { data } from "@/lib/data";
import { ENGINE_LABEL } from "@/lib/types";
import { relativeDay } from "@/lib/utils";
import { OpenChatButton } from "@/components/chat/OpenChatButton";

const ICONS = { high: AlertTriangle, medium: TrendingUp, info: Info };
const SEVERITY_TONE = {
  high:   { icon: "text-rose-400 bg-rose-950/40 border-rose-900/40",   badge: "danger"  as const },
  medium: { icon: "text-amber-400 bg-amber-950/40 border-amber-900/40",badge: "warn"    as const },
  info:   { icon: "text-sky-400 bg-sky-950/40 border-sky-900/40",      badge: "default" as const },
};

export function AlertList() {
  return (
    <Card className="p-5 fade-up fade-up-4" id="alerts">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight">Active Alerts</h2>
          <p className="text-xs text-zinc-500 mt-1">Auto-detected from Meta/Google ad insights, Braze events, Snowflake rollups, and LP test monitors</p>
        </div>
        <Badge variant="danger">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-400 pulse-danger" />
          {data.alerts.filter((a) => a.severity === "high").length} high priority
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {data.alerts.map((a) => {
          const Icon = ICONS[a.severity];
          const tone = SEVERITY_TONE[a.severity];
          return (
            <div
              key={a.id}
              className="group rounded-lg border border-zinc-800/60 bg-zinc-900/30 p-3.5 hover:border-zinc-700 transition-colors cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <div className={"h-8 w-8 rounded-lg flex items-center justify-center border shrink-0 " + tone.icon}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-medium text-zinc-100">{a.title}</h3>
                    {a.engine && <Badge variant="muted">{ENGINE_LABEL[a.engine]}</Badge>}
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{a.detail}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[11px] text-zinc-500">{relativeDay(a.createdAt)}</span>
                    <span className="text-zinc-700">·</span>
                    <OpenChatButton variant="ghost" prompt={`About this alert: "${a.title}". ${a.detail} — what should I do about it?`} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
