import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { data } from "@/lib/data";
import { ENGINE_LABEL, ENGINE_COLOR } from "@/lib/types";
import { relativeDay } from "@/lib/utils";
import { OpenChatButton } from "@/components/chat/OpenChatButton";

export function PromptsSection() {
  // Unique prompt texts (we have ~10 prompts × 4 engines)
  const byText = new Map<string, { text: string; category: string; engines: string[] }>();
  for (const p of data.prompts) {
    const cur = byText.get(p.text);
    if (cur) cur.engines.push(p.engine);
    else byText.set(p.text, { text: p.text, category: p.category, engines: [p.engine] });
  }
  const uniquePrompts = Array.from(byText.values()).sort((a, b) => a.text.localeCompare(b.text));

  return (
    <Card className="p-5 fade-up" id="prompts">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight">Inquiry Templates</h2>
          <p className="text-xs text-zinc-500 mt-1">
            {uniquePrompts.length} canonical growth-team requests · sampled across {data.series.length} touchpoints · {data.prompts.length} captured agent replies
          </p>
        </div>
        <Badge variant="muted">Growth queue</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {uniquePrompts.map((p) => {
          const matchingSamples = data.prompts.filter((s) => s.text === p.text);
          const allMentions = matchingSamples.flatMap((s) => s.mentions);
          const ourMentions = allMentions.filter((m) => m.brandId === data.ourBrandId).length;
          const ourCoverage = ourMentions / matchingSamples.length;
          const coveragePct = Math.round(ourCoverage * 100);
          const lastCaptured = matchingSamples.map((s) => s.capturedAt).sort().reverse()[0];

          return (
            <div
              key={p.text}
              className="rounded-lg border border-zinc-800/60 bg-zinc-900/30 hover:bg-zinc-900/50 transition-colors p-3.5 group"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <Badge variant="muted">{p.category}</Badge>
                    {p.engines.sort().map((e) => (
                      <span
                        key={e}
                        className="inline-flex items-center gap-1 text-[10px] text-zinc-500"
                      >
                        <span className="h-1 w-1 rounded-full" style={{ background: ENGINE_COLOR[e as keyof typeof ENGINE_COLOR] }} />
                        {ENGINE_LABEL[e as keyof typeof ENGINE_LABEL]}
                      </span>
                    ))}
                  </div>
                  <div className="text-sm text-zinc-200 font-medium leading-snug">
                    "{p.text}"
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-zinc-800/60">
                <div className="flex items-center gap-3 text-[11px]">
                  <span className={"tabular-nums font-medium " + (coveragePct >= 50 ? "text-emerald-300" : coveragePct === 0 ? "text-rose-300" : "text-amber-300")}>
                    {coveragePct}% routed to flagship brand
                  </span>
                  <span className="text-zinc-600">·</span>
                  <span className="text-zinc-500">last {relativeDay(lastCaptured)}</span>
                </div>
                <OpenChatButton variant="ghost" prompt={`Show me how this request type plays out across the growth touchpoints: "${p.text}"`}>
                  Open in chat →
                </OpenChatButton>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
