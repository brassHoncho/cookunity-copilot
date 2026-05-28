"use client";

import { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import { ChatPanel } from "./ChatPanel";

export function ChatLauncher() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handler() { setOpen(true); }
    window.addEventListener("open-copilot", handler);
    return () => window.removeEventListener("open-copilot", handler);
  }, []);

  // Esc to close
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Backdrop when open */}
      <div
        className={
          "fixed inset-0 z-20 bg-black/30 backdrop-blur-[1px] transition-opacity duration-200 " +
          (open ? "opacity-100" : "opacity-0 pointer-events-none")
        }
        onClick={() => setOpen(false)}
        aria-hidden
      />

      {/* Floating launcher button when closed */}
      <button
        onClick={() => setOpen(true)}
        className={
          "fixed bottom-6 right-6 z-10 h-12 w-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 text-zinc-950 shadow-xl shadow-emerald-900/40 flex items-center justify-center transition-all " +
          (open ? "opacity-0 scale-90 pointer-events-none" : "opacity-100 scale-100")
        }
        aria-label="Open Co-Pilot"
      >
        <Sparkles className="h-5 w-5" strokeWidth={2.4} />
      </button>

      <ChatPanel open={open} onClose={() => setOpen(false)} />
    </>
  );
}
