"use client";

import { useState } from "react";
import { Database, Send, Users, Clock, Copy, Check, AlertTriangle } from "lucide-react";

const CHANNEL_LABEL: Record<string, string> = {
  email: "Email",
  sms: "SMS",
  push: "Push",
  in_app: "In-App",
};

type Props = {
  audience_description: string;
  channel: string;
  ranOk: boolean;
  error?: string | null;
  sql: string;
  brazePayload: Record<string, unknown>;
  estimatedSize: number;
  sendTimeRecommendation: string;
  draftMessage: { headline: string; body: string; cta: string };
};

function fmtSize(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return `${n}`;
}

export function ChatBrazeSegment(props: Props) {
  const { audience_description, channel, ranOk, error, sql, brazePayload, estimatedSize, sendTimeRecommendation, draftMessage } = props;

  return (
    <div className="mt-2 rounded-xl border border-violet-900/40 bg-gradient-to-br from-violet-950/30 to-zinc-950 p-4 shadow-lg shadow-violet-900/20">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-7 w-7 rounded-lg bg-violet-500/20 border border-violet-700/40 flex items-center justify-center">
          <Database className="h-3.5 w-3.5 text-violet-300" strokeWidth={2.4} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-violet-400 font-medium">CRM Lifecycle</span>
            <span className="text-[10px] text-zinc-600">·</span>
            <span className="text-[10px] text-zinc-400 font-medium">Snowflake → Braze · live</span>
          </div>
          <div className="text-xs text-zinc-300 mt-0.5">{audience_description}</div>
        </div>
      </div>

      {!ranOk && (
        <div className="rounded-md border border-rose-900/40 bg-rose-950/20 p-3 flex items-start gap-2">
          <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0 mt-0.5" />
          <div className="text-[11px] text-rose-200">
            <div className="font-medium">Segment generation failed</div>
            <div className="text-rose-300/70 mt-0.5">{error ?? "unknown error"}</div>
          </div>
        </div>
      )}

      {ranOk && (
        <>
          {/* Stats row */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <StatCard icon={Users}    label="Audience size"  value={fmtSize(estimatedSize)} sub="estimated" />
            <StatCard icon={Clock}    label="Send-time"      value={sendTimeRecommendation} sub="recommended" />
          </div>

          {/* Snowflake SQL */}
          <CodeBlock title="Snowflake SQL" code={sql} language="sql" />

          {/* Braze segment payload */}
          <CodeBlock title="Braze segment payload" code={JSON.stringify(brazePayload, null, 2)} language="json" />

          {/* Draft message */}
          <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Send className="h-3 w-3 text-zinc-400" />
                <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">Draft · {CHANNEL_LABEL[channel] ?? channel}</span>
              </div>
              <CopyBtn payload={`${draftMessage.headline}\n\n${draftMessage.body}\n\n[${draftMessage.cta}]`} />
            </div>
            <div className="text-sm font-semibold text-zinc-100">{draftMessage.headline}</div>
            <div className="text-xs text-zinc-300 mt-1 leading-relaxed">{draftMessage.body}</div>
            <div className="mt-2">
              <span className="inline-flex items-center text-[10px] font-medium text-zinc-950 bg-violet-400 rounded px-2 py-1">
                {draftMessage.cta}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub }: { icon: typeof Send; label: string; value: string; sub: string }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className="h-3 w-3 text-zinc-400" />
        <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">{label}</span>
      </div>
      <div className="text-base font-semibold text-zinc-100 tabular-nums">{value}</div>
      <div className="text-[10px] text-zinc-500">{sub}</div>
    </div>
  );
}

function CodeBlock({ title, code, language }: { title: string; code: string; language: string }) {
  return (
    <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950/60 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-zinc-800 bg-zinc-900/40">
        <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">{title}</span>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-zinc-500">{language}</span>
          <CopyBtn payload={code} />
        </div>
      </div>
      <pre className="text-[11px] text-zinc-200 leading-relaxed p-3 overflow-x-auto font-mono whitespace-pre">
        {code}
      </pre>
    </div>
  );
}

function CopyBtn({ payload }: { payload: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(payload).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        });
      }}
      className="text-[10px] text-zinc-400 hover:text-zinc-100 flex items-center gap-1 transition-colors"
    >
      {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
