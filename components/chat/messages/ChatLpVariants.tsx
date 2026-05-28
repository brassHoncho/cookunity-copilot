"use client";

import { useState } from "react";
import { Rocket, Copy, Check, AlertTriangle } from "lucide-react";

const STRATEGY_TONE: Record<string, { label: string; bg: string; text: string }> = {
  emotion:      { label: "Emotion-led",      bg: "bg-rose-950/40 border-rose-900/40",      text: "text-rose-300" },
  outcome:      { label: "Outcome-led",      bg: "bg-emerald-950/40 border-emerald-900/40", text: "text-emerald-300" },
  social_proof: { label: "Social proof-led", bg: "bg-sky-950/40 border-sky-900/40",         text: "text-sky-300" },
};

type Variant = {
  strategy_label: string;
  hero_headline: string;
  subhead: string;
  cta_text: string;
  rationale: string;
};

type Props = {
  audience: string;
  offer: string;
  brand?: string | null;
  ranOk: boolean;
  error?: string | null;
  variants: Variant[];
};

export function ChatLpVariants({ audience, offer, brand, ranOk, error, variants }: Props) {
  return (
    <div className="mt-2 rounded-xl border border-sky-900/40 bg-gradient-to-br from-sky-950/30 to-zinc-950 p-4 shadow-lg shadow-sky-900/20">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-7 w-7 rounded-lg bg-sky-500/20 border border-sky-700/40 flex items-center justify-center">
          <Rocket className="h-3.5 w-3.5 text-sky-300" strokeWidth={2.4} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-sky-400 font-medium">Landing Page</span>
            <span className="text-[10px] text-zinc-600">·</span>
            <span className="text-[10px] text-zinc-400 font-medium">Hero variants · live</span>
          </div>
          <div className="text-xs text-zinc-300 mt-0.5 truncate" title={`${audience} · ${offer}${brand ? ` · ${brand}` : ""}`}>
            {audience} <span className="text-zinc-600">·</span> {offer}{brand ? <> <span className="text-zinc-600">·</span> {brand}</> : null}
          </div>
        </div>
      </div>

      {!ranOk && (
        <div className="rounded-md border border-rose-900/40 bg-rose-950/20 p-3 flex items-start gap-2">
          <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0 mt-0.5" />
          <div className="text-[11px] text-rose-200">
            <div className="font-medium">Variant generation failed</div>
            <div className="text-rose-300/70 mt-0.5">{error ?? "unknown error"}</div>
          </div>
        </div>
      )}

      {ranOk && (
        <div className="space-y-2">
          {variants.map((v, i) => (
            <VariantCard key={i} variant={v} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function VariantCard({ variant, index }: { variant: Variant; index: number }) {
  const [copied, setCopied] = useState(false);
  const tone = STRATEGY_TONE[variant.strategy_label] ?? { label: variant.strategy_label, bg: "bg-zinc-900/40 border-zinc-800", text: "text-zinc-300" };
  const copyPayload = `${variant.hero_headline}\n${variant.subhead}\n[${variant.cta_text}]`;

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 overflow-hidden">
      {/* Strategy label bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-zinc-800 bg-zinc-950/40">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] tabular-nums text-zinc-500 font-medium">{index + 1}.</span>
          <span className={`inline-flex items-center text-[10px] font-medium border rounded px-1.5 py-0.5 ${tone.bg} ${tone.text}`}>
            {tone.label}
          </span>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(copyPayload).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            });
          }}
          className="text-[10px] text-zinc-400 hover:text-zinc-100 flex items-center gap-1 transition-colors"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      {/* Hero preview */}
      <div className="px-4 py-4 bg-gradient-to-br from-zinc-900/60 to-zinc-950">
        <div className="text-base font-bold text-zinc-50 leading-tight">{variant.hero_headline}</div>
        <div className="text-xs text-zinc-300 mt-1.5 leading-relaxed">{variant.subhead}</div>
        <div className="mt-3">
          <span className="inline-flex items-center text-xs font-semibold text-zinc-950 bg-sky-400 rounded-md px-3 py-1.5">
            {variant.cta_text}
          </span>
        </div>
      </div>

      {/* Rationale */}
      <div className="px-3 py-2 border-t border-zinc-800 bg-zinc-950/40">
        <span className="text-[10px] text-zinc-500 italic">{variant.rationale}</span>
      </div>
    </div>
  );
}
