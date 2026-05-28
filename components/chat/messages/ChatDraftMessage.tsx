"use client";

import { useState } from "react";
import { Copy, Check, MessageSquare, AlertCircle } from "lucide-react";

type Props = {
  subject: string;
  body: string;
  suggestedChannel: string;
  urgency: "low" | "normal" | "high";
};

const URGENCY_TONE = {
  low:    "border-zinc-800/60 bg-zinc-900/40 text-zinc-400",
  normal: "border-sky-900/40 bg-sky-950/20 text-sky-300",
  high:   "border-rose-900/40 bg-rose-950/20 text-rose-300",
};

const URGENCY_LABEL = { low: "FYI", normal: "Heads up", high: "Action needed" };

/**
 * Convert lightweight markdown formatting (*bold*, _italic_, line breaks) to React.
 * Minimal — handles asterisks and underscores; nothing fancy.
 */
function renderMessageBody(body: string) {
  const lines = body.split("\n");
  return lines.map((line, lineIdx) => {
    // Tokenize *bold* and _italic_
    const tokens: React.ReactNode[] = [];
    let buf = "";
    let i = 0;
    const flushBuf = () => { if (buf) { tokens.push(buf); buf = ""; } };
    while (i < line.length) {
      const ch = line[i];
      if (ch === "*") {
        const end = line.indexOf("*", i + 1);
        if (end > i) {
          flushBuf();
          tokens.push(<strong key={`b${lineIdx}-${i}`} className="font-semibold text-zinc-100">{line.slice(i + 1, end)}</strong>);
          i = end + 1; continue;
        }
      }
      if (ch === "_") {
        const end = line.indexOf("_", i + 1);
        if (end > i) {
          flushBuf();
          tokens.push(<em key={`i${lineIdx}-${i}`} className="italic text-zinc-200">{line.slice(i + 1, end)}</em>);
          i = end + 1; continue;
        }
      }
      buf += ch; i++;
    }
    flushBuf();
    return (
      <span key={lineIdx} className="block">
        {tokens.length > 0 ? tokens : <span>&nbsp;</span>}
      </span>
    );
  });
}

export function ChatDraftMessage({ subject, body, suggestedChannel, urgency }: Props) {
  const [copied, setCopied] = useState(false);
  const copyText = `*${subject}*\n\n${body}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <div className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/70 overflow-hidden">
      {/* Message header bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-zinc-800 bg-zinc-900/60">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquare className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
          <span className="text-xs text-zinc-300 truncate font-mono">{suggestedChannel}</span>
          <span className={"shrink-0 text-[10px] px-1.5 py-0.5 rounded border " + URGENCY_TONE[urgency]}>
            {urgency === "high" && <AlertCircle className="h-2.5 w-2.5 inline-block mr-0.5" />}
            {URGENCY_LABEL[urgency]}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className={
            "shrink-0 inline-flex items-center gap-1 text-[11px] font-medium rounded-md px-2 py-1 transition-colors " +
            (copied
              ? "bg-emerald-500 text-zinc-950"
              : "bg-zinc-800 hover:bg-zinc-700 text-zinc-200")
          }
        >
          {copied ? <><Check className="h-3 w-3" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
        </button>
      </div>

      {/* Body */}
      <div className="px-4 py-3">
        <div className="flex items-start gap-2.5">
          <div className="h-7 w-7 rounded-md bg-gradient-to-br from-emerald-400 to-emerald-700 flex items-center justify-center text-zinc-950 text-[10px] font-bold shrink-0">
            OPS
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs font-semibold text-zinc-100">Growth Co-Pilot</span>
              <span className="text-[10px] text-zinc-500">draft</span>
            </div>
            <div className="text-sm text-zinc-100 font-semibold mt-0.5">{subject}</div>
            <div className="text-[13px] text-zinc-300 mt-1.5 leading-relaxed">
              {renderMessageBody(body)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
