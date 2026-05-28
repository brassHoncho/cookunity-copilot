"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Headphones } from "lucide-react";

type Props = {
  src?: string;
  title?: string;
  durationSeconds?: number;
};

function fmt(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * Persistent header chip — small audio control sitting next to the page title.
 * Click to expand into an inline player. Coordinates with ChatAudio via the
 * "audio-play" CustomEvent so only one source plays at a time.
 */
export function ArchitectureAudioChip({
  src = "/audio/architecture.mp3",
  title = "Growth AI architecture walkthrough",
  durationSeconds = 90,
}: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [open, setOpen] = useState(false);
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
    if (!open) {
      setOpen(true);
      // Defer play one tick so the audio element mounts first
      setTimeout(() => playPause(), 0);
      return;
    }
    playPause();
  }

  function playPause() {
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

  const pct = total > 0 ? (current / total) * 100 : 0;

  // Collapsed: small chip
  if (!open) {
    return (
      <button
        onClick={toggle}
        className="hidden md:inline-flex items-center gap-2 text-xs font-medium text-emerald-300 bg-emerald-950/40 hover:bg-emerald-950/60 border border-emerald-900/50 rounded-md px-3 py-2 transition-colors"
        aria-label="Play architecture walkthrough"
      >
        <Headphones className="h-3.5 w-3.5" />
        <span>Growth architecture walkthrough · 90s</span>
        <Play className="h-3 w-3 ml-0.5" />
      </button>
    );
  }

  // Expanded inline player
  return (
    <div className="hidden md:flex items-center gap-2.5 bg-emerald-950/40 border border-emerald-900/50 rounded-md pl-2 pr-3 py-1.5 min-w-[320px]">
      <button
        onClick={playPause}
        className="h-7 w-7 shrink-0 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center justify-center transition-colors"
        aria-label={playing ? "Pause" : "Play"}
      >
        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
      </button>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] text-emerald-300 font-medium truncate">{title}</div>
        <div
          className="mt-1 h-1 rounded-full bg-emerald-950/60 cursor-pointer overflow-hidden"
          onClick={(e) => {
            const a = audioRef.current;
            if (!a || !total) return;
            const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
            const p = (e.clientX - r.left) / r.width;
            a.currentTime = Math.max(0, Math.min(total, total * p));
            setCurrent(a.currentTime);
          }}
        >
          <div
            className="h-full rounded-full bg-emerald-400 transition-[width] duration-100"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <span className="text-[10px] text-emerald-200 tabular-nums shrink-0">
        {fmt(current)} / {fmt(total)}
      </span>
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
