"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Headphones, Volume2 } from "lucide-react";

type Props = {
  src?: string;
  title?: string;
  description?: string;
  durationSeconds?: number;
};

function fmt(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * Prominent horizontal audio player — designed to be impossible to miss.
 * Lives above the Growth Tools launcher on the dashboard. One-click play,
 * scrub bar, time display, status indicator. Coordinates with other audio
 * sources (chat audio card + header chip) via the "audio-play" CustomEvent.
 */
export function ArchitectureAudioSpotlight({
  src = "/audio/architecture.mp3",
  title = "How the growth AI stack is wired",
  description = "A 90-second narrated walkthrough — three loops (creative · segment · LP) sharing one data plane. Built and narrated by the engineer.",
  durationSeconds = 90,
}: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [total, setTotal] = useState(durationSeconds);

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
    <div className="relative overflow-hidden rounded-xl border border-emerald-900/50 bg-gradient-to-r from-emerald-950/40 via-zinc-950 to-zinc-950 p-5 fade-up fade-up-1 shadow-lg shadow-emerald-900/10">
      {/* Decorative pulse — subtle live indicator */}
      <div className="absolute top-4 right-4 hidden md:flex items-center gap-1.5 text-[10px] text-emerald-300/80 font-medium">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </span>
        Audio · 90 sec
      </div>

      <div className="flex items-center gap-4 md:gap-5">
        {/* Big play button */}
        <button
          onClick={toggle}
          className="h-14 w-14 md:h-16 md:w-16 shrink-0 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 text-zinc-950 flex items-center justify-center transition-all shadow-xl shadow-emerald-900/40 hover:scale-105"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7 ml-1" strokeWidth={2.4} />}
        </button>

        {/* Title + description + scrub bar */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-emerald-400 font-medium mb-0.5">
            <Headphones className="h-3 w-3" />
            <span>Listen to the architecture</span>
          </div>
          <div className="text-base md:text-lg font-semibold text-zinc-50 leading-snug">
            {title}
          </div>
          <div className="text-xs text-zinc-400 mt-1 leading-relaxed hidden md:block">
            {description}
          </div>

          {/* Scrub bar */}
          <div
            className="mt-3 h-2 rounded-full bg-zinc-800/80 cursor-pointer overflow-hidden group"
            onClick={(e) => {
              const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
              const p = (e.clientX - r.left) / r.width;
              seek(p);
            }}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-[width] duration-100 group-hover:brightness-110"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-500 tabular-nums">
            <span className="flex items-center gap-1">
              <Volume2 className="h-3 w-3" />
              <span>{fmt(current)}</span>
            </span>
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
