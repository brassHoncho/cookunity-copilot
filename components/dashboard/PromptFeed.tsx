import { MessageSquareQuote, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { data } from "@/lib/data";
import { ENGINE_LABEL, ENGINE_COLOR } from "@/lib/types";
import { relativeDay } from "@/lib/utils";

function highlightBrands(text: string) {
  // Wrap any brand name occurrence with a colored span
  const parts: Array<{ text: string; brandId: string | null }> = [{ text, brandId: null }];
  for (const brand of data.brands) {
    const next: Array<{ text: string; brandId: string | null }> = [];
    for (const part of parts) {
      if (part.brandId !== null) { next.push(part); continue; }
      const re = new RegExp(`(${brand.name})`, "g");
      const chunks = part.text.split(re);
      for (const c of chunks) {
        if (c === brand.name) next.push({ text: c, brandId: brand.id });
        else if (c.length > 0) next.push({ text: c, brandId: null });
      }
    }
    parts.splice(0, parts.length, ...next);
  }
  return parts;
}

export function PromptFeed() {
  // Take 4 most recent prompts (lowest capturedAt = most recent in our isoDay format)
  const sorted = [...data.prompts].sort((a, b) => b.capturedAt.localeCompare(a.capturedAt));
  // Take one from each engine if possible for variety
  const picked: typeof data.prompts = [];
  const seenEngines = new Set<string>();
  for (const p of sorted) {
    if (seenEngines.has(p.engine)) continue;
    picked.push(p);
    seenEngines.add(p.engine);
    if (picked.length === 4) break;
  }

  return (
    <Card className="p-5 fade-up fade-up-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquareQuote className="h-4 w-4 text-zinc-400" />
            <h2 className="text-base font-semibold tracking-tight">Recent Growth Inquiries</h2>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Briefs + questions from the Growth team · chef brand routing highlighted · {data.prompts.length} inquiries tracked total
          </p>
        </div>
        <button className="text-[11px] text-zinc-400 hover:text-zinc-200 flex items-center gap-1">
          View all <ExternalLink className="h-3 w-3" />
        </button>
      </div>

      <div className="space-y-2.5">
        {picked.map((p) => {
          const parts = highlightBrands(p.response);
          return (
            <div
              key={p.id}
              className="rounded-lg border border-zinc-800/60 bg-zinc-900/30 p-3.5 hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-start justify-between gap-3 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ background: ENGINE_COLOR[p.engine] }}
                  />
                  <span className="text-xs font-medium text-zinc-300 truncate">
                    “{p.text}”
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="muted">{ENGINE_LABEL[p.engine]}</Badge>
                  <span className="text-[11px] text-zinc-500">{relativeDay(p.capturedAt)}</span>
                </div>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {parts.map((part, i) => {
                  if (!part.brandId) return <span key={i}>{part.text}</span>;
                  const b = data.brands.find((x) => x.id === part.brandId)!;
                  return (
                    <span
                      key={i}
                      className={
                        "font-medium px-1 rounded " +
                        (b.isOurs
                          ? "text-emerald-300 bg-emerald-950/40"
                          : "text-zinc-200 bg-zinc-800/60")
                      }
                    >
                      {part.text}
                    </span>
                  );
                })}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
