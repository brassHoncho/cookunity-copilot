"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Headphones } from "lucide-react";

type Props = {
  title: string;
  subtitle?: string;
  src: string;
  durationSeconds?: number;
  topic?: string;
};

function fmt(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function ChatAudio({ title, subtitle, src, durationSeconds }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [total, setTotal] = useState(durationSeconds ?? 0);

  // Listen for global stop events so only one audio plays at a time
  useEffect(() => {
    function stopOthers(e: Event) {
      const id = (e as CustomEvent<{ src: string }>).detail?.src;
      if (id && id !== src && audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setPlaying(false);
      }
    }
    window.addEventListener("audio-play", stopOthers);
    return () => window.removeEventListener("audio-play", stopOthers);
  }, [src]);

  function toggle() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      window.dispatchEvent(new CustomEvent("audio-play", { detail: { src } }));
      void a.play();
      setPlaying(true);
    } else {
      a.pause();
      setPlaying(false);
    }
  }

  function onTime() {
    const a = audioRef.current;
    if (!a) return;
    setCurrent(a.currentTime);
    if (a.duration && Number.isFinite(a.duration)) setTotal(a.duration);
  }

  function seek(pct: number) {
    const a = audioRef.current;
    if (!a || !total) return;
    a.currentTime = Math.max(0, Math.min(total, total * pct));
    setCurrent(a.currentTime);
  }

  const pct = total > 0 ? (current / total) * 100 : 0;
  const remaining = total > 0 ? Math.max(0, total - current) : 0;

  return (
    <div className="mt-2 rounded-xl border border-emerald-900/40 bg-gradient-to-br from-emerald-950/30 to-zinc-950 p-4 shadow-lg shadow-emerald-900/20">
      <div className="flex items-start gap-3">
        <button
          onClick={toggle}
          className="h-11 w-11 shrink-0 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center justify-center transition-colors shadow-md shadow-emerald-900/40"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-emerald-400 font-medium">
            <Headphones className="h-3 w-3" />
            <span>Narrated walkthrough</span>
          </div>
          <div className="text-sm font-medium text-zinc-100 leading-snug mt-0.5 truncate">{title}</div>
          {subtitle && <div className="text-[11px] text-zinc-500 mt-0.5">{subtitle}</div>}

          {/* Scrub bar */}
          <div
            className="mt-3 h-1.5 rounded-full bg-zinc-800/80 cursor-pointer overflow-hidden"
            onClick={(e) => {
              const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
              const p = (e.clientX - r.left) / r.width;
              seek(p);
            }}
          >
            <div
              className="h-full rounded-full bg-emerald-400 transition-[width] duration-100"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-500 tabular-nums">
            <span>{fmt(current)}</span>
            <span>{playing ? `-${fmt(remaining)}` : fmt(total)}</span>
          </div>
        </div>
      </div>

      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onTimeUpdate={onTime}
        onLoadedMetadata={onTime}
        onEnded={() => { setPlaying(false); setCurrent(0); }}
      />
    </div>
  );
}
