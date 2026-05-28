"use client";

import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "ghost" | "block";

function openCopilot(prompt?: string) {
  window.dispatchEvent(new CustomEvent("open-copilot", { detail: { prompt } }));
}

export function OpenChatButton({
  prompt,
  variant = "primary",
  children,
  className,
}: {
  prompt?: string;
  variant?: Variant;
  children?: React.ReactNode;
  className?: string;
}) {
  const base = "transition-colors inline-flex items-center";

  if (variant === "block") {
    return (
      <button
        onClick={() => openCopilot(prompt)}
        className={cn(
          base,
          "w-full justify-center gap-1.5 text-xs font-medium bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-md py-1.5",
          className
        )}
      >
        {children ?? "Open chat →"}
      </button>
    );
  }
  if (variant === "ghost") {
    return (
      <button
        onClick={() => openCopilot(prompt)}
        className={cn(base, "gap-1 text-[11px] text-emerald-400 hover:text-emerald-300 font-medium", className)}
      >
        {children ?? "Ask Co-Pilot →"}
      </button>
    );
  }
  return (
    <button
      onClick={() => openCopilot(prompt)}
      className={cn(
        base,
        "gap-1.5 text-xs font-medium bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-md px-3 py-2",
        className
      )}
    >
      <Sparkles className="h-3.5 w-3.5" />
      {children ?? "Ask Co-Pilot"}
    </button>
  );
}
