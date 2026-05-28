"use client";

import { useChat } from "@ai-sdk/react";
import { useEffect, useRef, useState } from "react";
import { Sparkles, X, ArrowUp, Loader2 } from "lucide-react";
import { ToolPending, ToolResult } from "./messages/ToolDispatcher";

const STARTER_PROMPTS = [
  { label: "Generate 4 Meta ad variants for Rick Bayless's spring menu launch", icon: "🎨" },
  { label: "Build a Braze segment: subscribers with 2+ orders in last 30 days who skipped this week", icon: "🎯" },
  { label: "Draft 3 LP hero variants for the Father's Day gift-card push", icon: "🚀" },
  { label: "Walk me through how the growth AI stack is wired", icon: "🎧" },
];

export function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [pending, setPending] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { messages, input, handleInputChange, handleSubmit, isLoading, append, setInput } = useChat({
    api: "/api/chat",
    onToolCall: ({ toolCall }) => setPending(toolCall.toolName),
    onFinish: () => setPending(null),
    onError: () => setPending(null),
  });

  // Auto-scroll on new messages
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading]);

  // Listen for global open-copilot events with optional prefilled prompt
  useEffect(() => {
    function handler(e: Event) {
      const detail = (e as CustomEvent<{ prompt?: string }>).detail;
      if (detail?.prompt) {
        // Submit immediately
        append({ role: "user", content: detail.prompt });
      } else if (inputRef.current) {
        setTimeout(() => inputRef.current?.focus(), 200);
      }
    }
    window.addEventListener("open-copilot", handler);
    return () => window.removeEventListener("open-copilot", handler);
  }, [append]);

  function onStarterClick(prompt: string) {
    append({ role: "user", content: prompt });
  }

  return (
    <aside
      className={
        "fixed top-0 right-0 bottom-0 w-full sm:w-[440px] z-30 border-l border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-xl transition-transform duration-300 ease-out " +
        (open ? "translate-x-0" : "translate-x-full")
      }
      aria-hidden={!open}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-700 flex items-center justify-center shadow-md shadow-emerald-900/40">
              <Sparkles className="h-3.5 w-3.5 text-zinc-950" strokeWidth={2.5} />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">Growth Co-Pilot</div>
              <div className="text-[10px] text-zinc-500">Claude Sonnet 4.6 · grounded in Snowflake + Braze + ad insights</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-md flex items-center justify-center text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/60 transition-colors"
            aria-label="Close chat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.length === 0 && (
            <div className="space-y-4 pt-2">
              <div className="text-center">
                <div className="inline-flex h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500/30 to-emerald-900/20 border border-emerald-800/40 items-center justify-center mb-3">
                  <Sparkles className="h-5 w-5 text-emerald-400" />
                </div>
                <h3 className="text-sm font-semibold text-zinc-100">Hey — I'm your Growth Co-Pilot.</h3>
                <p className="text-xs text-zinc-500 mt-1 px-4 leading-relaxed">
                  I have 30 days of engagement across 40 chef brands, every alert, and live tools to generate ad copy, build Braze segments, and draft LP heroes.
                  Ask anything.
                </p>
              </div>
              <div className="space-y-1.5 pt-2">
                <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium px-1 mb-1.5">
                  Try
                </div>
                {STARTER_PROMPTS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => onStarterClick(p.label)}
                    className="w-full text-left text-xs text-zinc-300 hover:text-zinc-100 bg-zinc-900/40 hover:bg-zinc-800/60 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-2.5 transition-colors flex items-center gap-2"
                  >
                    <span className="text-sm">{p.icon}</span>
                    <span className="flex-1">{p.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => <Message key={m.id} message={m} />)}

          {isLoading && pending && <ToolPending toolName={pending} />}
          {isLoading && !pending && (
            <div className="flex items-center gap-2 text-[11px] text-zinc-500">
              <Loader2 className="h-3 w-3 animate-spin" />
              Thinking…
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => { setPending(null); handleSubmit(e); }}
          className="border-t border-[var(--color-border)] p-3"
        >
          <div className="relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (input.trim()) handleSubmit(e as unknown as React.FormEvent);
                }
              }}
              placeholder="Generate ad variants, build a Braze segment, draft LP heroes…"
              rows={1}
              className="w-full resize-none bg-zinc-900/60 border border-zinc-800 focus:border-zinc-600 rounded-lg pl-3 pr-10 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors min-h-[44px] max-h-[160px]"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-md bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 flex items-center justify-center transition-colors"
              aria-label="Send"
            >
              {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.5} />}
            </button>
          </div>
          <div className="mt-1.5 text-[10px] text-zinc-600 px-1">
            Enter to send · Shift+Enter for newline
          </div>
        </form>
      </div>
    </aside>
  );
}

function Message({ message }: { message: any }) {
  const isUser = message.role === "user";

  // Collect text content + tool invocations from parts (AI SDK v4 shape)
  // Fall back to message.content (string) for early text-only messages.
  const parts: any[] = Array.isArray(message.parts) ? message.parts : [];
  const text = parts
    .filter((p: any) => p.type === "text")
    .map((p: any) => p.text)
    .join("") || (typeof message.content === "string" ? message.content : "");
  const toolParts = parts.filter((p: any) => p.type === "tool-invocation");
  // Legacy field on some shapes:
  const legacyTools = !toolParts.length && Array.isArray(message.toolInvocations) ? message.toolInvocations : [];

  return (
    <div className={isUser ? "flex justify-end" : ""}>
      <div className={isUser ? "max-w-[85%]" : "w-full"}>
        {text && (
          <div
            className={
              isUser
                ? "inline-block bg-emerald-500 text-zinc-950 text-sm rounded-2xl rounded-br-md px-3.5 py-2 font-medium"
                : "text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap"
            }
          >
            {text}
          </div>
        )}
        {toolParts.map((p: any, i: number) => {
          const inv = p.toolInvocation;
          if (!inv) return null;
          if (inv.state === "result") {
            return <ToolResult key={i} toolName={inv.toolName} result={inv.result} />;
          }
          return <ToolPending key={i} toolName={inv.toolName} />;
        })}
        {legacyTools.map((inv: any, i: number) => {
          if (inv.state === "result") {
            return <ToolResult key={`l${i}`} toolName={inv.toolName} result={inv.result} />;
          }
          return <ToolPending key={`l${i}`} toolName={inv.toolName} />;
        })}
      </div>
    </div>
  );
}
