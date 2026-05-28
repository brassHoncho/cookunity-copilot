"use client";

import { Sparkles, Database, Rocket } from "lucide-react";

type ToolCardProps = {
  icon: typeof Sparkles;
  iconBg: string;
  iconBorder: string;
  iconColor: string;
  accentColor: string;
  label: string;
  title: string;
  description: string;
  integrations: string[];
  cta: string;
  prompt: string;
};

const TOOLS: ToolCardProps[] = [
  {
    icon: Sparkles,
    iconBg: "bg-emerald-500/20",
    iconBorder: "border-emerald-700/40",
    iconColor: "text-emerald-300",
    accentColor: "emerald",
    label: "Creative Studio",
    title: "Generate ad copy variants live",
    description: "Channel-aware copy generation across Meta, Google, YouTube, email, and SMS — with per-variant angle + rationale.",
    integrations: ["Meta Ads", "Google Ads", "YouTube", "Email", "SMS"],
    cta: "Try a brief",
    prompt: "Generate 4 Meta ad variants for Rick Bayless's spring menu launch. Audience: lapsed urban subscribers. Angle: taste-first.",
  },
  {
    icon: Database,
    iconBg: "bg-violet-500/20",
    iconBorder: "border-violet-700/40",
    iconColor: "text-violet-300",
    accentColor: "violet",
    label: "CRM Lifecycle",
    title: "NL → Snowflake SQL → Braze segment",
    description: "Plain-English audience → generated SQL against the warehouse, Braze payload, audience size estimate, send-time recommendation, and a draft message.",
    integrations: ["Snowflake", "Braze", "Email", "SMS", "Push"],
    cta: "Build a segment",
    prompt: "Build a Braze segment: subscribers who've had 2+ orders in the last 30 days but skipped this week, who prefer Asian cuisine. Channel: SMS.",
  },
  {
    icon: Rocket,
    iconBg: "bg-sky-500/20",
    iconBorder: "border-sky-700/40",
    iconColor: "text-sky-300",
    accentColor: "sky",
    label: "Landing Pages",
    title: "LP hero variants on demand",
    description: "Generate 3 hero variants (emotion-led / outcome-led / social-proof-led) per campaign with rendered previews and a test recommendation.",
    integrations: ["LP Build", "Vercel", "A/B Test Harness", "UTM"],
    cta: "Generate variants",
    prompt: "Draft 3 LP hero variants for the Father's Day gift-card push. Audience: gift-givers ages 35-55. Offer: $25 off first month. Brand: Rick Bayless.",
  },
];

export function GrowthToolsLauncher() {
  return (
    <div className="rounded-xl border border-zinc-800 bg-gradient-to-br from-zinc-900/60 to-zinc-950 p-5 fade-up fade-up-2">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight">Growth Tools</h2>
            <span className="inline-flex items-center text-[10px] font-medium text-emerald-300 bg-emerald-950/40 border border-emerald-900/40 rounded px-1.5 py-0.5">
              3 live
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Production-style tools wired to the AI co-pilot. Each one makes a real Claude call and returns structured output.
          </p>
        </div>
        <div className="hidden md:flex items-center gap-1.5 text-[10px] text-zinc-500">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {TOOLS.map((t) => <ToolCard key={t.label} {...t} />)}
      </div>
    </div>
  );
}

function ToolCard(props: ToolCardProps) {
  const { icon: Icon, iconBg, iconBorder, iconColor, accentColor, label, title, description, integrations, cta, prompt } = props;

  function openWithPrompt() {
    window.dispatchEvent(new CustomEvent("open-copilot", { detail: { prompt } }));
  }

  // Tailwind doesn't know about dynamic class names from `accentColor`; we hardcode
  // hover + button color classes per accent below.
  const buttonClass =
    accentColor === "emerald"
      ? "bg-emerald-500 hover:bg-emerald-400 shadow-emerald-900/40"
      : accentColor === "violet"
      ? "bg-violet-500 hover:bg-violet-400 shadow-violet-900/40"
      : "bg-sky-500 hover:bg-sky-400 shadow-sky-900/40";

  const integrationBorder =
    accentColor === "emerald"
      ? "border-emerald-900/30 text-emerald-300/80"
      : accentColor === "violet"
      ? "border-violet-900/30 text-violet-300/80"
      : "border-sky-900/30 text-sky-300/80";

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 flex flex-col">
      <div className="flex items-start gap-3 mb-3">
        <div className={`h-9 w-9 rounded-lg ${iconBg} border ${iconBorder} flex items-center justify-center shrink-0`}>
          <Icon className={`h-4.5 w-4.5 ${iconColor}`} strokeWidth={2.4} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">{label}</div>
          <div className="text-sm font-semibold text-zinc-100 leading-snug mt-0.5">{title}</div>
        </div>
      </div>

      <p className="text-xs text-zinc-400 leading-relaxed mb-3 flex-1">{description}</p>

      {/* Integration badges — make the wire-up tangible */}
      <div className="mb-3">
        <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium mb-1.5">Wired to</div>
        <div className="flex flex-wrap gap-1">
          {integrations.map((i) => (
            <span
              key={i}
              className={`inline-flex items-center text-[10px] font-medium ${integrationBorder} bg-zinc-950/60 border rounded px-1.5 py-0.5`}
            >
              {i}
            </span>
          ))}
        </div>
      </div>

      <button
        onClick={openWithPrompt}
        className={`w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold ${buttonClass} text-zinc-950 rounded-md py-2 transition-colors shadow-md`}
      >
        {cta}
      </button>
    </div>
  );
}
