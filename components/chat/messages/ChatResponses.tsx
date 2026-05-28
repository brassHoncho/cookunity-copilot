"use client";

import { ENGINE_LABEL, ENGINE_COLOR, type Engine } from "@/lib/types";
import { data as seed } from "@/lib/data";

type Sample = {
  id: string;
  prompt: string;
  engine: Engine;
  capturedAt: string;
  response: string;
  mentionedBrandIds: string[];
};

function highlight(text: string) {
  const parts: Array<{ text: string; brandId: string | null }> = [{ text, brandId: null }];
  for (const brand of seed.brands) {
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

export function ChatResponses({ title, samples }: { title: string; samples: Sample[] }) {
  return (
    <div className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 space-y-2">
      <div className="text-xs font-medium text-zinc-200">{title}</div>
      {samples.map((s) => {
        const parts = highlight(s.response);
        return (
          <div key={s.id} className="rounded-md border border-zinc-800/60 bg-zinc-900/40 p-2.5">
            <div className="flex items-center gap-2 mb-1">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: ENGINE_COLOR[s.engine] }} />
              <span className="text-[10px] uppercase tracking-wider text-zinc-500">{ENGINE_LABEL[s.engine]}</span>
              <span className="text-[10px] text-zinc-600">·</span>
              <span className="text-[10px] text-zinc-500 italic truncate">"{s.prompt}"</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              {parts.map((p, i) => {
                if (!p.brandId) return <span key={i}>{p.text}</span>;
                const b = seed.brands.find((x) => x.id === p.brandId)!;
                return (
                  <span
                    key={i}
                    className={
                      "font-medium px-1 rounded " +
                      (b.isOurs ? "text-emerald-300 bg-emerald-950/40" : "text-zinc-200 bg-zinc-800/60")
                    }
                  >
                    {p.text}
                  </span>
                );
              })}
            </p>
          </div>
        );
      })}
    </div>
  );
}
