"use client";

import { Radio, AlertCircle, CheckCircle2 } from "lucide-react";
import { ENGINE_LABEL, ENGINE_COLOR, type Engine } from "@/lib/types";
import { data as seed } from "@/lib/data";

type EngineResult = {
  engine: Engine;
  response: string;
  mentions: Array<{ brandId: string; position: number }>;
  ranOk: boolean;
  error?: string;
};

type Props = {
  prompt: string;
  engines: EngineResult[];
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

function EngineCard({ result }: { result: EngineResult }) {
  const { engine, response, mentions, ranOk, error } = result;
  const parts = ranOk ? highlight(response) : [];
  const ours = mentions.find((m) => seed.brands.find((b) => b.id === m.brandId)?.isOurs);
  const color = ENGINE_COLOR[engine];

  return (
    <div
      className={
        "rounded-lg border p-3 flex flex-col gap-2 min-w-0 " +
        (ranOk
          ? "border-indigo-900/40 bg-gradient-to-br from-indigo-950/20 to-zinc-950/60"
          : "border-rose-900/30 bg-rose-950/10")
      }
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <span className="relative flex h-2 w-2 shrink-0">
            {ranOk && (
              <>
                <span className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping" style={{ background: color }} />
                <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: color }} />
              </>
            )}
            {!ranOk && <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />}
          </span>
          <span className="text-[10px] uppercase tracking-wider font-medium text-zinc-300 truncate">
            {ENGINE_LABEL[engine]}
          </span>
        </div>
        {ranOk ? <CheckCircle2 className="h-3 w-3 text-emerald-400" /> : <AlertCircle className="h-3 w-3 text-rose-400" />}
      </div>

      {!ranOk ? (
        <div className="text-[11px] text-rose-200/80 leading-relaxed">
          {error ?? "Query failed"}
        </div>
      ) : (
        <>
          <p className="text-[11px] text-zinc-300 leading-relaxed flex-1">
            {parts.map((p, i) => {
              if (!p.brandId) return <span key={i}>{p.text}</span>;
              const b = seed.brands.find((x) => x.id === p.brandId)!;
              return (
                <span
                  key={i}
                  className={
                    "font-medium px-1 rounded " +
                    (b.isOurs ? "text-indigo-300 bg-indigo-950/50" : "text-zinc-200 bg-zinc-800/70")
                  }
                >
                  {p.text}
                </span>
              );
            })}
          </p>

          {mentions.length > 0 && (
            <div className="pt-2 border-t border-zinc-800/60 flex flex-wrap gap-1">
              {mentions.map((m) => {
                const b = seed.brands.find((x) => x.id === m.brandId)!;
                return (
                  <span
                    key={m.brandId}
                    className={
                      "text-[10px] px-1.5 py-0.5 rounded border " +
                      (b.isOurs
                        ? "text-indigo-300 bg-indigo-950/40 border-indigo-900/40"
                        : "text-zinc-300 bg-zinc-800/60 border-zinc-700")
                    }
                    style={{ borderLeft: `3px solid ${b.color}` }}
                  >
                    #{m.position} {b.name}
                  </span>
                );
              })}
            </div>
          )}

          {ours && (
            <div className="text-[10px] text-indigo-400 font-medium">
              ✓ Rick Bayless at #{ours.position}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function ChatLive({ prompt, engines }: Props) {
  const okCount = engines.filter((e) => e.ranOk).length;
  return (
    <div className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Radio className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-[10px] uppercase tracking-wider font-medium text-emerald-300">
            Live · {engines.length} engine{engines.length === 1 ? "" : "s"} · {okCount} of {engines.length} OK
          </span>
        </div>
      </div>

      <div className="text-[11px] text-zinc-500 italic mb-2 px-1">"{prompt}"</div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {engines.map((e) => <EngineCard key={e.engine} result={e} />)}
      </div>
    </div>
  );
}
