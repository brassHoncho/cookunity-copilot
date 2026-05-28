"use client";

import { useState } from "react";
import { Sparkles, Copy, Check, AlertTriangle } from "lucide-react";

const CHANNEL_LABEL: Record<string, string> = {
  meta: "Meta Ads",
  google: "Google Ads",
  youtube: "YouTube",
  email: "Email",
  sms: "SMS",
};

type Variant = {
  angle: string;
  headline: string;
  body: string;
  cta: string;
  rationale: string;
};

type Props = {
  brief: string;
  channel: string;
  ranOk: boolean;
  error?: string | null;
  variants: Variant[];
};

export function ChatAdVariants({ brief, channel, ranOk, error, variants }: Props) {
  return (
    <div className="mt-2 rounded-xl border border-emerald-900/40 bg-gradient-to-br from-emerald-950/30 to-zinc-950 p-4 shadow-lg shadow-emerald-900/20">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-7 w-7 rounded-lg bg-emerald-500/20 border border-emerald-700/40 flex items-center justify-center">
          <Sparkles className="h-3.5 w-3.5 text-emerald-300" strokeWidth={2.4} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-medium">Creative Studio</span>
            <span className="text-[10px] text-zinc-600">·</span>
            <span className="text-[10px] text-zinc-400 font-medium">{CHANNEL_LABEL[channel] ?? channel} · live</span>
          </div>
          <div className="text-xs text-zinc-300 mt-0.5 truncate" title={brief}>{brief}</div>
        </div>
      </div>

      {!ranOk && (
        <div className="rounded-md border border-rose-900/40 bg-rose-950/20 p-3 flex items-start gap-2">
          <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0 mt-0.5" />
          <div className="text-[11px] text-rose-200">
            <div className="font-medium">Generation failed</div>
            <div className="text-rose-300/70 mt-0.5">{error ?? "unknown error"}</div>
          </div>
        </div>
      )}

      {ranOk && (
        <div className="space-y-2">
          {variants.map((v, i) => (
            <VariantRow key={i} variant={v} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function VariantRow({ variant, index }: { variant: Variant; index: number }) {
  const [copied, setCopied] = useState(false);
  const copyPayload = `${variant.headline}\n\n${variant.body}\n\n[${variant.cta}]`;

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] tabular-nums text-zinc-500 font-medium">{index + 1}.</span>
          <span className="inline-flex items-center text-[10px] font-medium text-emerald-300 bg-emerald-950/40 border border-emerald-900/40 rounded px-1.5 py-0.5">
            {variant.angle}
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
      <div className="text-sm font-semibold text-zinc-100 leading-snug">{variant.headline}</div>
      {variant.body && (
        <div className="text-xs text-zinc-300 mt-1 leading-relaxed">{variant.body}</div>
      )}
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center text-[10px] font-medium text-zinc-950 bg-emerald-400 rounded px-2 py-1">
          {variant.cta}
        </span>
        <span className="text-[10px] text-zinc-500 italic truncate" title={variant.rationale}>{variant.rationale}</span>
      </div>
    </div>
  );
}
