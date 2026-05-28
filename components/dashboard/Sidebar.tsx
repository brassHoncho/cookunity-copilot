import { LayoutDashboard, MessageSquareQuote, Building2, Bell, Settings2, Sparkles, Map } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { data } from "@/lib/data";
import { OpenChatButton } from "@/components/chat/OpenChatButton";

const nav = [
  { label: "Overview",   icon: LayoutDashboard,    href: "#overview", active: true  },
  { label: "Briefs",     icon: MessageSquareQuote, href: "#prompts",  active: false, count: new Set(data.prompts.map((p) => p.text)).size },
  { label: "Chef Brands",icon: Building2,          href: "#brands",   active: false, count: data.brands.length },
  { label: "Alerts",     icon: Bell,               href: "#alerts",   active: false, count: data.alerts.length, alertCount: true },
  { label: "Roadmap",    icon: Map,                href: "#roadmap",  active: false, count: 7 },
  { label: "Settings",   icon: Settings2,          href: "#",         active: false },
];

export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-[260px] shrink-0 border-r border-[var(--color-border)] bg-[var(--color-surface)]/40 backdrop-blur-md relative z-10">
      <div className="px-5 py-5 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-400 to-indigo-700 flex items-center justify-center shadow-lg shadow-indigo-900/30">
            <Sparkles className="h-4 w-4 text-zinc-900" strokeWidth={2.5} />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight">Growth Co-Pilot</div>
            <div className="text-[11px] text-zinc-500">CookUnity chef brand network</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map((n) => {
          const Icon = n.icon;
          return (
            <a
              key={n.label}
              href={n.href}
              className={
                "group flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors " +
                (n.active
                  ? "bg-zinc-800/60 text-white"
                  : "text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200")
              }
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {n.label}
              </span>
              {typeof n.count === "number" && (
                <Badge variant={n.alertCount && n.count > 0 ? "danger" : "muted"}>{n.count}</Badge>
              )}
            </a>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-[var(--color-border)]">
        <div className="rounded-lg bg-gradient-to-br from-indigo-950/60 to-zinc-900 border border-indigo-900/40 p-3">
          <div className="text-[11px] uppercase tracking-wider text-indigo-400 font-medium mb-1">
            Co-Pilot ready
          </div>
          <div className="text-xs text-zinc-300 leading-relaxed">
            Generate ad copy variants live, build a Braze segment from plain English, draft LP heroes, or hear the growth-stack walkthrough.
          </div>
          <div className="mt-3"><OpenChatButton variant="block" /></div>
        </div>
      </div>
    </aside>
  );
}
