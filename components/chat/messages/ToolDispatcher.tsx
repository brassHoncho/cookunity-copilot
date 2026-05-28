"use client";

import { Loader2 } from "lucide-react";
import { ChatChart } from "./ChatChart";
import { ChatLeaderboard } from "./ChatLeaderboard";
import { ChatCompare } from "./ChatCompare";
import { ChatResponses } from "./ChatResponses";
import { ChatAlerts } from "./ChatAlerts";
import { ChatLive } from "./ChatLive";
import { ChatContext } from "./ChatContext";
import { ChatDraftMessage } from "./ChatDraftMessage";
import { ChatAudio } from "./ChatAudio";
import { ChatAdVariants } from "./ChatAdVariants";
import { ChatBrazeSegment } from "./ChatBrazeSegment";
import { ChatLpVariants } from "./ChatLpVariants";

const TOOL_LABEL: Record<string, string> = {
  get_sov_timeseries: "Fetching engagement trends across chef brands",
  get_leaderboard: "Loading chef brand leaderboard",
  compare_brands: "Comparing chef brands",
  get_recent_responses: "Pulling recent growth-team inquiries",
  get_alerts: "Scanning growth alerts",
  query_live_engines: "Running prompt against Claude + ChatGPT live",
  get_workspace_context: "Loading network context",
  format_message_draft: "Drafting team message",
  play_architecture_walkthrough: "Cueing up the architecture walkthrough",
  generate_ad_variants: "Generating ad copy variants live",
  nl_to_braze_segment: "Building Snowflake query + Braze segment live",
  generate_lp_variants: "Generating LP hero variants live",
};

export function ToolPending({ toolName }: { toolName: string }) {
  return (
    <div className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/40 px-3 py-2 flex items-center gap-2">
      <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-400" />
      <span className="text-[11px] text-zinc-400">{TOOL_LABEL[toolName] ?? `Running ${toolName}`}…</span>
    </div>
  );
}

export function ToolResult({ toolName, result }: { toolName: string; result: any }) {
  if (!result || typeof result !== "object") return null;

  switch (toolName) {
    case "get_sov_timeseries":
      return <ChatChart {...result} />;
    case "get_leaderboard":
      return <ChatLeaderboard {...result} />;
    case "compare_brands":
      return <ChatCompare {...result} />;
    case "get_recent_responses":
      return <ChatResponses {...result} />;
    case "get_alerts":
      return <ChatAlerts {...result} />;
    case "query_live_engines":
      return <ChatLive {...result} />;
    case "get_workspace_context":
      return <ChatContext {...result} />;
    case "format_message_draft":
      return <ChatDraftMessage {...result} />;
    case "play_architecture_walkthrough":
      return <ChatAudio {...result} />;
    case "generate_ad_variants":
      return <ChatAdVariants {...result} />;
    case "nl_to_braze_segment":
      return <ChatBrazeSegment {...result} />;
    case "generate_lp_variants":
      return <ChatLpVariants {...result} />;
    default:
      return (
        <div className="mt-2 rounded-md border border-zinc-800 bg-zinc-950/40 px-2 py-1 text-[10px] text-zinc-500">
          {toolName} ✓
        </div>
      );
  }
}
