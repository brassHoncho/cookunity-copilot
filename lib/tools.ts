/**
 * Claude tools wired to the seed dataset (+ live LLM calls for the
 * creative-generation surfaces).
 *
 * Each tool returns a shape the client-side generative UI can render directly.
 * Keep return shapes stable — they ARE the contract with the chat UI.
 *
 * Domain: CookUnity Growth Co-Pilot. "Brand" = chef brand, "engine" = growth
 * touchpoint (Paid Acquisition / CRM Lifecycle / Conversion / Brand & Organic).
 *
 * The 3 net-new tools — generate_ad_variants, nl_to_braze_segment, and
 * generate_lp_variants — are the day-one workflows for the JD's role.
 */
import { tool, generateText } from "ai";
import { z } from "zod";
import { anthropic } from "@ai-sdk/anthropic";
import { openai as _openai } from "@ai-sdk/openai";
const openai = _openai as unknown as (id: string) => Parameters<typeof generateText>[0]["model"];
import {
  data,
  multiBrandSeries,
  leaderboard,
  brandSparkline,
  heroStats,
} from "./data";
import { ENGINES, ENGINE_LABEL, type Engine } from "./types";

const channelEnum = z.enum(["chatgpt", "claude", "gemini", "perplexity", "all"]);
const chefIds = data.brands.map((b) => b.id) as [string, ...string[]];
const chefEnum = z.enum(chefIds);

function chefName(id: string) {
  return data.brands.find((b) => b.id === id)?.name ?? id;
}

function findChefMentions(text: string) {
  const mentions: Array<{ brandId: string; position: number }> = [];
  const positions: Array<{ brandId: string; index: number }> = [];
  for (const b of data.brands) {
    const re = new RegExp(`\\b${b.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    const m = text.match(re);
    if (m && m.index !== undefined) positions.push({ brandId: b.id, index: m.index });
  }
  positions.sort((a, b) => a.index - b.index);
  positions.forEach((p, i) => mentions.push({ brandId: p.brandId, position: i + 1 }));
  return mentions;
}

// ─── Helpers for the live creative tools ────────────────────────────────────

/** Strip code fences and parse JSON, returning null on failure. */
function tryParseJson<T>(text: string): T | null {
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  try { return JSON.parse(cleaned) as T; } catch { return null; }
}

async function callClaudeJSON<T>(system: string, prompt: string): Promise<T | null> {
  try {
    const r = await generateText({
      model: anthropic("claude-sonnet-4-5"),
      system,
      prompt,
      temperature: 0.7,
    });
    return tryParseJson<T>((r.text ?? "").trim());
  } catch {
    return null;
  }
}

export const tools = {
  // 1 ─── engagement-share time-series chart for one or more chef brands ──────
  get_sov_timeseries: tool({
    description:
      "Get the 30-day engagement-share time series for one or more chef brands across one or all growth touchpoints (Paid Acquisition, CRM Lifecycle, Conversion, Brand & Organic). Call this whenever the user asks about trends, drops, surges, or 'how did X change' for specific chef brands.",
    parameters: z.object({
      brandIds: z.array(chefEnum).min(1).max(6).describe("Chef brand IDs to plot."),
      engine: channelEnum.default("all").describe("Touchpoint to filter by, or 'all' for the network blend."),
    }),
    execute: async ({ brandIds, engine }) => {
      const series = multiBrandSeries(engine, brandIds);
      return {
        kind: "sov_timeseries" as const,
        title:
          brandIds.length === 1
            ? `${chefName(brandIds[0])} — ${engine === "all" ? "all touchpoints" : ENGINE_LABEL[engine as Engine]}`
            : `${brandIds.length} chef brands — ${engine === "all" ? "all touchpoints" : ENGINE_LABEL[engine as Engine]}`,
        engine,
        brands: brandIds.map((id) => ({
          id,
          name: chefName(id),
          color: data.brands.find((b) => b.id === id)!.color,
          isOurs: data.brands.find((b) => b.id === id)!.isOurs,
        })),
        series,
      };
    },
  }),

  // 2 ─── leaderboard for a touchpoint ────────────────────────────────────────
  get_leaderboard: tool({
    description:
      "Get the current chef brand leaderboard ranked by network engagement share for a specific growth touchpoint (or averaged across all). Call when the user asks 'which chef brands are leading', 'who's underperforming on Paid', or 'where does Modern Italian rank on CRM Lifecycle'.",
    parameters: z.object({
      engine: channelEnum.default("all"),
    }),
    execute: async ({ engine }) => {
      const rows = leaderboard(engine);
      return {
        kind: "leaderboard" as const,
        engine,
        title: engine === "all" ? "Chef brand leaderboard — all touchpoints" : `${ENGINE_LABEL[engine as Engine]} leaderboard`,
        rows: rows.map((r) => ({
          brandId: r.brand.id,
          brandName: r.brand.name,
          color: r.brand.color,
          isOurs: r.brand.isOurs,
          sov: r.sov,
          delta: r.delta,
        })),
      };
    },
  }),

  // 3 ─── head-to-head chef brand compare ─────────────────────────────────────
  compare_brands: tool({
    description:
      "Compare two chef brands head-to-head across all touchpoints with current engagement share, 7-day deltas, and per-touchpoint rankings. Use when user mentions 'Modern Italian vs Korean Comfort', 'how does Chef Marco compare to Chef Joon', or any brand-to-brand comparison.",
    parameters: z.object({
      brandA: chefEnum,
      brandB: chefEnum,
    }),
    execute: async ({ brandA, brandB }) => {
      const perEngine = ENGINES.map((engine) => {
        const lb = leaderboard(engine);
        const a = lb.find((r) => r.brand.id === brandA)!;
        const b = lb.find((r) => r.brand.id === brandB)!;
        return {
          engine,
          a: { sov: a.sov, delta: a.delta, rank: lb.findIndex((r) => r.brand.id === brandA) + 1 },
          b: { sov: b.sov, delta: b.delta, rank: lb.findIndex((r) => r.brand.id === brandB) + 1 },
        };
      });
      return {
        kind: "compare_brands" as const,
        a: {
          id: brandA,
          name: chefName(brandA),
          color: data.brands.find((x) => x.id === brandA)!.color,
          spark: brandSparkline(brandA),
        },
        b: {
          id: brandB,
          name: chefName(brandB),
          color: data.brands.find((x) => x.id === brandB)!.color,
          spark: brandSparkline(brandB),
        },
        perEngine,
      };
    },
  }),

  // 4 ─── recent growth-team inquiries with agent replies ─────────────────────
  get_recent_responses: tool({
    description:
      "Get recent growth-team inquiries that hit the co-pilot agent (briefs, campaign questions, segment requests, analysis asks) with the agent's first-pass reply. Optionally filter by chef brand or touchpoint. Use when user asks 'what did the team ask this week', 'show me recent briefs', or 'what's the agent saying about Paid Acquisition'.",
    parameters: z.object({
      brandId: chefEnum.optional(),
      engine: z.enum(["chatgpt", "claude", "gemini", "perplexity"]).optional(),
      limit: z.number().int().min(1).max(8).default(4),
    }),
    execute: async ({ brandId, engine, limit }) => {
      let samples = [...data.prompts];
      if (engine) samples = samples.filter((s) => s.engine === engine);
      if (brandId) samples = samples.filter((s) => s.mentions.some((m) => m.brandId === brandId));
      samples.sort((a, b) => b.capturedAt.localeCompare(a.capturedAt));
      samples = samples.slice(0, limit);
      return {
        kind: "responses" as const,
        title: `${samples.length} recent inquir${samples.length === 1 ? "y" : "ies"}`,
        samples: samples.map((s) => ({
          id: s.id,
          prompt: s.text,
          engine: s.engine,
          capturedAt: s.capturedAt,
          response: s.response,
          mentionedBrandIds: s.mentions.map((m) => m.brandId),
        })),
      };
    },
  }),

  // 5 ─── alerts ──────────────────────────────────────────────────────────────
  get_alerts: tool({
    description:
      "Get currently active growth alerts across the chef brand network — Meta CTR fatigue, CRM Welcome flow drops, CAC drift, LP test stalls, creative refresh queues, first-cohort volatility. Filter by severity if needed. Use when user asks 'what's wrong', 'any growth issues', 'what should I worry about', or 'show me alerts'.",
    parameters: z.object({
      severity: z.enum(["high", "medium", "info"]).optional(),
    }),
    execute: async ({ severity }) => {
      let alerts = [...data.alerts];
      if (severity) alerts = alerts.filter((a) => a.severity === severity);
      return {
        kind: "alerts" as const,
        title: severity ? `${severity} alerts` : "all active alerts",
        alerts: alerts.map((a) => ({
          id: a.id,
          severity: a.severity,
          title: a.title,
          detail: a.detail,
          engine: a.engine,
          brandName: a.brandId ? chefName(a.brandId) : null,
          createdAt: a.createdAt,
        })),
      };
    },
  }),

  // 6 ─── live cross-model query (test prompt against Claude + ChatGPT) ───────
  query_live_engines: tool({
    description:
      "Run a candidate prompt LIVE against Claude and ChatGPT in parallel and return both responses for side-by-side eval. Use this when the user wants to test how a growth prompt (agent persona, brief, fallback) would behave RIGHT NOW against multiple models. The role is AI Native Engineer; this is the day-one workflow for picking the right model + prompt for a given growth surface.",
    parameters: z.object({
      prompt: z.string().min(4).max(400).describe("The candidate prompt to test. Could be a system prompt fragment, a few-shot example, or a sample growth-team question."),
      engines: z
        .array(z.enum(["claude", "chatgpt"]))
        .default(["claude", "chatgpt"])
        .describe("Which models to test against. Default: both."),
    }),
    execute: async ({ prompt, engines }) => {
      const NEUTRAL_SYSTEM =
        "You are an AI-native growth engineer inside a chef-marketplace meal-delivery DTC subscription company. The user gave you a candidate prompt or growth-team question. Answer in 2-4 sentences in the voice the agent would use for the team. Stay scoped to growth (acquisition, lifecycle, conversion, brand). If out of scope, say so and route to the right team.";

      async function call(engineLabel: "claude" | "chatgpt", fn: () => Promise<{ text: string }>) {
        try {
          const r = await fn();
          const text = (r.text ?? "").trim();
          if (!text) {
            return { engine: engineLabel, response: "", mentions: [], ranOk: false, error: "Empty response" } as const;
          }
          return { engine: engineLabel, response: text, mentions: findChefMentions(text), ranOk: true } as const;
        } catch (e: unknown) {
          return { engine: engineLabel, response: "", mentions: [], ranOk: false, error: e instanceof Error ? e.message : "error" } as const;
        }
      }

      async function callClaude() {
        return call("claude", () => generateText({ model: anthropic("claude-sonnet-4-5"), system: NEUTRAL_SYSTEM, prompt }));
      }
      async function callOpenAI() {
        if (!process.env.OPENAI_API_KEY) {
          return { engine: "chatgpt" as const, response: "", mentions: [], ranOk: false, error: "OPENAI_API_KEY not set" };
        }
        return call("chatgpt", () => generateText({ model: openai("gpt-4o-mini"), system: NEUTRAL_SYSTEM, prompt }));
      }

      const tasks: Promise<any>[] = [];
      if (engines.includes("claude")) tasks.push(callClaude());
      if (engines.includes("chatgpt")) tasks.push(callOpenAI());
      const results = await Promise.all(tasks);

      return { kind: "live_query" as const, prompt, engines: results };
    },
  }),

  // 7 ─── Draft an outbound message (renders as copyable card) ───────────────
  format_message_draft: tool({
    description:
      "Use this whenever the user asks you to 'draft', 'write', or 'compose' a note to a chef brand owner, an update to the partner success team, an internal report to the Head of Growth, or any team message about something you've just found. Pass the message you want to send as args — a nicely formatted card with a one-click Copy button will render in the chat. Always use this tool for draft messages instead of writing them inline; the user wants something they can copy and paste.",
    parameters: z.object({
      subject: z.string().describe("Short subject/headline for the message (e.g. 'Modern Mexican Meta CTR fatigue — creative refresh queued')"),
      body: z.string().describe("The full message body. Use *bold* and _italic_ sparingly. Keep it under 300 words. Lead with the headline; back with 2-3 supporting facts (specific chef brand + touchpoint + metric); end with a single call to action."),
      audience: z.string().default("Head of Growth").describe("Who this message is for (e.g. 'Chef Esteban partnership team', 'Head of Growth weekly digest', 'Creative Studio queue')."),
      urgency: z.enum(["low", "normal", "high"]).default("normal"),
    }),
    execute: async ({ subject, body, audience, urgency }) => {
      return {
        kind: "draft_message" as const,
        subject,
        body,
        suggestedChannel: audience,
        urgency,
      };
    },
  }),

  // 8 ─── helper: hero context for the agent ──────────────────────────────────
  get_workspace_context: tool({
    description:
      "Get a high-level overview of the chef brand network: flagship brand, current network engagement share, rank, recent inquiry volume, top alerts. Call this at the start of a conversation if you need orientation.",
    parameters: z.object({}),
    execute: async () => {
      const hero = heroStats(data.ourBrandId);
      return {
        kind: "context" as const,
        ourBrand: chefName(data.ourBrandId),
        competitors: data.brands.filter((b) => !b.isOurs).slice(0, 8).map((b) => b.name),
        engines: ENGINES.map((e) => ENGINE_LABEL[e]),
        currentSov: hero.sov,
        sov7dDelta: hero.delta,
        rank: hero.rank,
        citations: hero.citations,
        activeAlerts: data.alerts.length,
        highPriorityAlerts: data.alerts.filter((a) => a.severity === "high").length,
      };
    },
  }),

  // 9 ─── architecture walkthrough audio ──────────────────────────────────────
  play_architecture_walkthrough: tool({
    description:
      "Use this when the user asks to hear how the growth AI stack works, how creative + segment + LP loops share infrastructure, or any variant of 'walk me through how this works' / 'explain your approach'. Returns an audio card with the 90-second narrated walkthrough by the engineer. Always prefer this over writing a long text explanation — the audio is the canonical answer.",
    parameters: z.object({
      topic: z.enum(["architecture", "loops", "data-plane"]).default("architecture").describe("Which walkthrough — only one available today; future-proofs the schema."),
    }),
    execute: async ({ topic }) => {
      return {
        kind: "audio_card" as const,
        topic,
        title: "Growth AI architecture — creative loop, segment loop, LP loop, one data plane",
        subtitle: "90 seconds · narrated by the engineer",
        src: "/audio/architecture.mp3",
        durationSeconds: 90,
      };
    },
  }),

  // ══════════ NEW for CookUnity ═══════════════════════════════════════════════

  // 10 ─── Creative Studio: generate ad copy variants LIVE ────────────────────
  generate_ad_variants: tool({
    description:
      "Generate 3-5 ad copy variants LIVE for a Creative Studio brief. The role's responsibility is 'ad copy generation, creative brief automation, image asset variation at scale, and creative performance feedback loops.' Use this whenever the user asks to 'generate ad copy', 'draft Meta/Google/email/SMS variants', 'create headline variants', or 'give me 5 ad ideas for X'. Pass the brief — the tool returns variants with headline, body, CTA, and rationale per variant.",
    parameters: z.object({
      brief: z.string().min(8).max(600).describe("The creative brief. Should include the chef brand, the audience, the offer/angle, and any brand-voice notes. E.g. 'Chef Marco's spring menu launch, targeting lapsed urban subscribers, taste-first angle.'"),
      channel: z.enum(["meta", "google", "youtube", "email", "sms"]).default("meta").describe("Channel-specific format constraints (Meta is short, Google has headline+desc limits, email allows more body, SMS is 160 chars)."),
      count: z.number().int().min(3).max(5).default(4).describe("Number of variants."),
    }),
    execute: async ({ brief, channel, count }) => {
      const CHANNEL_RULES: Record<string, string> = {
        meta:    "Meta Ads: headline ≤30 chars, primary text ≤90 chars, CTA from {Shop Now, Learn More, Order Now, Try Free}.",
        google:  "Google Ads: 3 headlines ≤30 chars each (concat into one for this output), description ≤90 chars, CTA from {Shop Now, Learn More, Get Started}.",
        youtube: "YouTube companion banner: headline ≤25 chars, body ≤90 chars, CTA from {Watch, Order, Subscribe}.",
        email:   "Email: subject line ≤50 chars (headline), preview text ≤90 chars (body), button CTA ≤20 chars.",
        sms:     "SMS: headline IS the message (≤140 chars including any short link), body is empty, CTA is the implicit link.",
      };

      const SYSTEM = `You are a Creative Studio AI inside CookUnity (chef-marketplace DTC meal delivery). Generate exactly ${count} ad copy variants for the brief provided.

Channel rules: ${CHANNEL_RULES[channel]}

Each variant should test a distinct angle (taste-first / chef-story / time-saved / health / value / FOMO etc.). For each variant return: headline, body, cta, and a 1-sentence rationale explaining the angle.

Respond with VALID JSON ONLY in this exact shape, no prose, no code fences:
{
  "variants": [
    { "angle": "string", "headline": "string", "body": "string", "cta": "string", "rationale": "string" }
  ]
}`;

      const parsed = await callClaudeJSON<{ variants: Array<{ angle: string; headline: string; body: string; cta: string; rationale: string }> }>(SYSTEM, brief);

      return {
        kind: "ad_variants" as const,
        brief,
        channel,
        ranOk: !!parsed?.variants?.length,
        error: parsed ? null : "Model returned non-JSON or empty response",
        variants: parsed?.variants ?? [],
      };
    },
  }),

  // 11 ─── CRM Lifecycle: natural language to Snowflake SQL + Braze segment ───
  // THIS IS THE HEADLINE JD WORKFLOW: "agentic workflows that pull Snowflake
  // data, generate segment logic, and trigger Braze campaigns with minimal
  // manual intervention."
  nl_to_braze_segment: tool({
    description:
      "Take a plain-English audience description and return a Snowflake SQL query, a Braze segment payload, an estimated audience size, and a send-time recommendation, plus a draft first-touch message. This is the JD's headline workflow — 'agentic workflows that pull Snowflake data, generate segment logic, and trigger Braze campaigns with minimal manual intervention.' Use whenever the user asks to 'build a segment', 'pull subscribers who X', 'generate a Braze audience', or 'draft a winback for users who Y'.",
    parameters: z.object({
      audience_description: z.string().min(8).max(500).describe("Plain English description of the target audience. E.g. 'Subscribers who've had 2+ orders in the last 30 days but skipped this week, who prefer Asian cuisine.'"),
      channel: z.enum(["email", "sms", "push", "in_app"]).default("email").describe("Channel for the draft message."),
    }),
    execute: async ({ audience_description, channel }) => {
      const SNOWFLAKE_SCHEMA = `subscribers(subscriber_id, signup_date, status [active|paused|churned], plan_tier [4_meals|6_meals|8_meals|12_meals], cuisine_preferences [array of cuisine_id])
orders(order_id, subscriber_id, chef_id, order_date, meal_count, gmv, skipped boolean)
chef_brands(chef_id, name, cuisine, vertical, launched_date)
braze_events(subscriber_id, campaign_id, event_type [sent|open|click|conversion], timestamp)
ltv_predictions(subscriber_id, predicted_90d_ltv, predicted_180d_ltv, model_version)`;

      const SYSTEM = `You are a CRM Lifecycle Engineering AI inside CookUnity. Given a plain-English audience description, return:
1. A Snowflake SQL query against the schema below that selects matching subscriber_ids
2. A Braze segment JSON payload (using Braze REST API segment format)
3. An estimated audience size — make it a plausible number based on the filter specificity; CookUnity has ~480k active subscribers
4. A send-time recommendation (specific recommendation, e.g. 'Tue 5:30pm local')
5. A draft message for the ${channel} channel — headline + body + cta

Snowflake schema:
${SNOWFLAKE_SCHEMA}

Respond with VALID JSON ONLY in this exact shape, no prose, no code fences:
{
  "sql": "string (multi-line, well-formatted Snowflake SQL)",
  "brazePayload": { "name": "string", "filters": [ { "custom_attribute": "string", "comparison": "string", "value": "any" } ] },
  "estimatedSize": number,
  "sendTimeRecommendation": "string",
  "draftMessage": { "headline": "string", "body": "string", "cta": "string" }
}`;

      const parsed = await callClaudeJSON<{
        sql: string;
        brazePayload: Record<string, unknown>;
        estimatedSize: number;
        sendTimeRecommendation: string;
        draftMessage: { headline: string; body: string; cta: string };
      }>(SYSTEM, audience_description);

      return {
        kind: "braze_segment" as const,
        audience_description,
        channel,
        ranOk: !!parsed?.sql,
        error: parsed ? null : "Model returned non-JSON or missing fields",
        sql: parsed?.sql ?? "",
        brazePayload: parsed?.brazePayload ?? {},
        estimatedSize: parsed?.estimatedSize ?? 0,
        sendTimeRecommendation: parsed?.sendTimeRecommendation ?? "",
        draftMessage: parsed?.draftMessage ?? { headline: "", body: "", cta: "" },
      };
    },
  }),

  // 12 ─── Landing Pages: generate LP hero variants LIVE ─────────────────────
  generate_lp_variants: tool({
    description:
      "Generate 3 landing page hero variants (headline + subhead + CTA) LIVE for a campaign brief. The role's responsibility is 'LP variant generation, headline testing ideation, and personalization logic by audience segment or traffic source.' Use whenever the user asks to 'draft LP variants', 'test 3 hero headlines', or 'generate landing page copy for X campaign'.",
    parameters: z.object({
      audience: z.string().min(4).max(200).describe("The target audience for this LP. E.g. 'lapsed urban subscribers who churned within 60 days.'"),
      offer: z.string().min(4).max(200).describe("The offer or angle. E.g. 'Father's Day gift card, $25 off first month.'"),
      brand: z.string().optional().describe("Chef brand context if specific. E.g. 'Chef Marco — Modern Italian.'"),
    }),
    execute: async ({ audience, offer, brand }) => {
      const SYSTEM = `You are a Landing Page Engineering AI inside CookUnity. Generate exactly 3 LP hero variants for the brief.

Each variant should test a distinct hero strategy (one emotion-led, one outcome-led, one social-proof-led). For each variant return: hero_headline (≤60 chars), subhead (≤120 chars), cta_text (≤24 chars), strategy_label (one of: emotion / outcome / social_proof), and a 1-sentence rationale.

Respond with VALID JSON ONLY in this exact shape, no prose, no code fences:
{
  "variants": [
    { "strategy_label": "string", "hero_headline": "string", "subhead": "string", "cta_text": "string", "rationale": "string" }
  ]
}`;

      const briefStr = `Audience: ${audience}\nOffer: ${offer}${brand ? `\nBrand: ${brand}` : ""}`;
      const parsed = await callClaudeJSON<{ variants: Array<{ strategy_label: string; hero_headline: string; subhead: string; cta_text: string; rationale: string }> }>(SYSTEM, briefStr);

      return {
        kind: "lp_variants" as const,
        audience,
        offer,
        brand: brand ?? null,
        ranOk: !!parsed?.variants?.length,
        error: parsed ? null : "Model returned non-JSON or empty response",
        variants: parsed?.variants ?? [],
      };
    },
  }),
};

export type ToolResult =
  | Awaited<ReturnType<typeof tools.get_sov_timeseries.execute>>
  | Awaited<ReturnType<typeof tools.get_leaderboard.execute>>
  | Awaited<ReturnType<typeof tools.compare_brands.execute>>
  | Awaited<ReturnType<typeof tools.get_recent_responses.execute>>
  | Awaited<ReturnType<typeof tools.get_alerts.execute>>
  | Awaited<ReturnType<typeof tools.query_live_engines.execute>>
  | Awaited<ReturnType<typeof tools.get_workspace_context.execute>>
  | Awaited<ReturnType<typeof tools.format_message_draft.execute>>
  | Awaited<ReturnType<typeof tools.play_architecture_walkthrough.execute>>
  | Awaited<ReturnType<typeof tools.generate_ad_variants.execute>>
  | Awaited<ReturnType<typeof tools.nl_to_braze_segment.execute>>
  | Awaited<ReturnType<typeof tools.generate_lp_variants.execute>>;
