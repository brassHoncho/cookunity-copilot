import { Activity } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { data } from "@/lib/data";
import { OpenChatButton } from "@/components/chat/OpenChatButton";
import { ArchitectureAudioChip } from "./ArchitectureAudioChip";

export function Header() {
  const updated = new Date(data.generatedAt);
  return (
    <header className="flex items-center justify-between gap-4 mb-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">CookUnity</h1>
          <Badge variant="accent">Growth Co-Pilot</Badge>
        </div>
        <p className="text-sm text-zinc-500 mt-1">
          {data.brands.length} chef brands · Snowflake × Braze × Meta/Google · live creative + segment + LP tools
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <Activity className="h-3.5 w-3.5 text-emerald-400" />
          <span>Updated {updated.toLocaleString("en-US", { hour: "numeric", minute: "2-digit", month: "short", day: "numeric" })}</span>
        </div>
        <ArchitectureAudioChip />
        <OpenChatButton variant="primary" className="hidden md:inline-flex" />
      </div>
    </header>
  );
}
