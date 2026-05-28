/**
 * Tech roadmap pitched against the public CookUnity AI Native Engineer,
 * Growth Marketing JD.
 *
 * Anchored to the JD's stated responsibilities:
 *   - Performance Marketing (bid analysis, pacing, creative scoring, anomaly)
 *   - Creative Studio (ad copy, brief automation, image variation, feedback loops)
 *   - CRM & Lifecycle (agentic workflows: Snowflake -> segment -> Braze)
 *   - Landing Pages & Conversion (LP variant gen, headline testing, personalization)
 *   - Growth Ops (internal AI tools, dashboards, Slack bots, report generators)
 *   - Growth Product (recommendations, dynamic content, smart nudges)
 *   - Tooling & Infrastructure (repeatable skills + team enablement)
 *
 * Success metric the JD names: 5-10 production-grade AI tools/workflows live
 * and actively used by the team within the first 4 months.
 *
 * These are explicitly *starting hypotheses*, not prescriptions. No internal
 * CookUnity context informed any of this. Expect heavy reshuffle on contact
 * with reality.
 */

export type Phase = 1 | 2 | 3;

export interface RoadmapPillar {
  id: string;
  icon: string;
  title: string;
  outcome: string;
  phase: Phase;
  timeframe: string;
  jdMapping: string;
  actions: string[];
}

export const PHASES: Record<Phase, { label: string; range: string; tone: "emerald" | "sky" | "violet" }> = {
  1: { label: "First 90 Days",             range: "Days 1-90",    tone: "emerald" },
  2: { label: "5-10 Tools Live",            range: "Days 91-180",  tone: "sky"     },
  3: { label: "Growth Operating System",   range: "Days 181-365", tone: "violet"  },
};

export const ROADMAP: RoadmapPillar[] = [
  {
    id: "performance-marketing",
    icon: "📊",
    title: "Performance Marketing AI Suite",
    outcome: "Bid strategy analysis, budget pacing, creative performance scoring, and anomaly detection across SEM, Meta, Affiliate, and YouTube — running as agentic workflows that surface decisions instead of dashboards that require interpretation.",
    phase: 1,
    timeframe: "Days 1-45",
    jdMapping: "Build AI-powered tools to automate bid strategy analysis, budget pacing alerts, creative performance scoring, and anomaly detection across paid channels (SEM, Meta, Affiliate, YouTube, etc.)",
    actions: [
      "Audit current paid-channel reporting and identify the 5 decisions Growth makes most often (rebalance, refresh, pause, scale, kill).",
      "Anomaly detection v1: CPL drift, CPM spike, conversion-rate drop, day-pacing skew — paged to Slack with the suggested action attached.",
      "Bid strategy agent: pulls last 14 days per ad set, flags exhaustion, recommends budget rebalance with rationale.",
      "Creative performance scoring: per-creative CTR + conversion + day-decay, ranked weekly into 'scale / hold / refresh / kill' buckets.",
      "Channel-level cost-of-incrementality checks (not just last-click) tied to the LTV model.",
      "Auto-paused experiments: if CAC exceeds the LTV threshold for the chef brand by >25% for 5 days, pause the ad set automatically with audit log.",
      "Per-chef-brand budget guardrails (max daily, max CAC, target ROAS) encoded as config and enforced by the agent.",
      "Daily executive digest: 3 paragraphs to the Head of Growth on what moved + what's queued. Auto-drafted nightly, reviewed at 7am.",
      "Pre-launch checklist agent: before any new campaign goes live, validates UTMs, conversion event setup, audience overlap, and budget pacing.",
      "Quarterly perf-marketing tooling retro: which agents the team relies on, which got retired, which need a v2.",
    ],
  },
  {
    id: "creative-studio",
    icon: "🎨",
    title: "Creative Studio AI Loop",
    outcome: "Ad copy and image variation generated at scale, brief automation that closes the loop between analytics and the studio team, and creative output volume that grows without proportional headcount.",
    phase: 1,
    timeframe: "Days 1-60",
    jdMapping: "Develop AI workflows for ad copy generation, creative brief automation, image asset variation at scale, and creative performance feedback loops between analytics and the studio team.",
    actions: [
      "Ship generate_ad_variants in production (it's already in this demo) and wire it to the studio team's brief intake form.",
      "Channel-specific format rules encoded as constraints (Meta short form, Google headline+desc limits, email subject/preview, SMS 140 chars).",
      "Brand-voice library per chef brand: persona, tone, vocabulary, prohibitions — sourced from chef interviews + winning creative analysis.",
      "Brief automation: structured intake form -> generated variants -> studio review queue -> winning variant attribution.",
      "Image variation pipeline: Gemini multimodal + style-transfer for chef-led photography variants at scale (food angle, lighting, plating).",
      "Creative-perf feedback loop: every shipped creative tagged with brief metadata; weekly digest shows which angles + voice patterns won.",
      "Banned-phrase + brand-safety linter: catches off-brand or restricted language pre-ship.",
      "Localization expansion: same creative engine generates SP / FR / PT variants for international cohorts with cultural-fit guardrails.",
      "Studio queue dashboard: what's drafted, what's in review, what's shipped, win-rate per brief author.",
      "Quarterly creative-loop retro: did volume grow without head-count cost? Did win-rate hold? What's the next angle to test?",
    ],
  },
  {
    id: "crm-lifecycle",
    icon: "🎯",
    title: "CRM Lifecycle Agentic Workflows",
    outcome: "Plain-English audience descriptions flow into Snowflake SQL, Braze segments, send-time-optimized messages, and triggered campaigns — minimal manual intervention. The JD's headline workflow, productionized.",
    phase: 1,
    timeframe: "Days 1-60",
    jdMapping: "Implement AI-driven personalization and send-time optimization across email, SMS, push, and in-app channels; build agentic workflows that pull Snowflake data, generate segment logic, and trigger Braze campaigns with minimal manual intervention.",
    actions: [
      "Ship nl_to_braze_segment in production (it's already in this demo) and wire it to the lifecycle team's segment intake form.",
      "Schema-aware SQL generator: the agent knows the Snowflake schema and validates joins, filters, and aggregations against the catalog.",
      "Audience-size estimator that runs the generated SQL in a cheap warehouse + reports estimated reach before commit.",
      "Send-time optimization: per-recipient model trained on historical Braze open/click data; agent suggests send window with confidence interval.",
      "Multi-channel orchestration: a single brief can spawn email + SMS + push + in-app variants with channel-appropriate copy.",
      "Welcome flow refresh: rebuild the activation sequence per cuisine preference, with eval gate on activation lift.",
      "Winback automation: subscribers who skip 3+ weeks auto-enter a winback flow with chef-brand-aware offers, capped per-recipient frequency.",
      "Lifecycle eval set: golden test segments + expected reach + expected send-time, run nightly to catch model + schema drift.",
      "Compliance + frequency caps: hard limits encoded so the agent can't accidentally over-send to a user across multiple campaigns.",
      "Quarterly lifecycle retro: campaign volume, activation rate, churn delta, complaint rate — all tied back to the agent-generated workflows.",
    ],
  },
  {
    id: "lp-conversion",
    icon: "🚀",
    title: "Landing Pages & Conversion Engine",
    outcome: "LP variants generated per campaign, headline testing automated, and personalization logic driven by audience segment or traffic source — no more manual LP build for every promo cycle.",
    phase: 2,
    timeframe: "Days 45-150",
    jdMapping: "Automate LP variant generation, headline testing ideation, and personalization logic by audience segment or traffic source.",
    actions: [
      "Ship generate_lp_variants in production (it's already in this demo) and wire it to the LP build pipeline.",
      "Multivariate test harness: deterministic bucketing + sticky 90-day cookie + server-side variant attribution + UTM + click-ID capture.",
      "Per-traffic-source LP swap: Meta audience sees a different hero than Google search audience sees, driven by the agent's audience-fit classifier.",
      "Headline + hero + CTA library tagged by win-rate, retired automatically when significance drops below threshold.",
      "LP brief automation: campaign + audience + offer + brand -> 3 variants in the queue within 5 minutes.",
      "Personalization tokens: chef name, cuisine, offer dynamically inserted per-user with safety guardrails (no PII in hero copy).",
      "LP performance digest: weekly per-variant lift report tied to downstream trial signups + paid activation.",
      "Auto-stop logic: tests with no significance after 14 days + sufficient sample size get auto-stopped with a recommendation.",
      "Per-segment lift attribution: the same variant lifts 8% on Meta lapsed and tanks on Google search — surface and act on it.",
      "Quarterly LP-engine retro: which patterns won across audiences, which got commoditized, what to ship next.",
    ],
  },
  {
    id: "growth-ops",
    icon: "🔧",
    title: "Growth Ops Internal Tooling",
    outcome: "Internal AI tools — dashboards, Slack bots, report generators — that compress repetitive analytical work and accelerate decision-making across every Growth subteam.",
    phase: 2,
    timeframe: "Days 60-180",
    jdMapping: "Build internal AI tools — dashboards, Slack bots, report generators — that reduce repetitive analytical work and accelerate decision-making across the team.",
    actions: [
      "Daily Growth Slack digest: auto-drafted summary of yesterday's anomalies + wins + queued decisions, delivered at 7am.",
      "Self-serve report generator: anyone on the Growth team types 'what's the activation rate for Plant-Forward Cohort 2 vs Cohort 1' and gets a report.",
      "Per-subteam dashboards: Performance / Creative / Lifecycle / LP / Brand each get their own quality-of-life surface.",
      "Slack bot for any tool in this app — the same agent + tool set exposed as /growth in Slack so the team can ask without context-switching.",
      "Recurring report automation: weekly chef-brand performance, monthly cohort LTV, quarterly executive review — all auto-drafted.",
      "Trigger library: any Growth event (campaign ship, segment update, LP variant launch) can fire a Slack/email/dashboard hook.",
      "Internal AI assistant for the Growth team — answers 'how do I X', 'show me the docs for Y', 'who's the owner of Z' — grounded in the team's wiki + chat history.",
      "Per-tool usage analytics: which tools are loved, which are ignored. Retire the ignored ones, double down on the loved ones.",
      "Cost-tracking dashboard for every AI call: spend per tool per subteam, budget alerts before headline-grabby overruns.",
      "Quarterly Growth Ops retro: time-saved per week per role, decisions accelerated, what to build next.",
    ],
  },
  {
    id: "growth-product",
    icon: "🧠",
    title: "Growth Product — AI Features in the Product",
    outcome: "AI-powered features that accelerate funnel conversion and retention: recommendations, dynamic content, smart nudges. The work moves from marketing surfaces to the product itself.",
    phase: 3,
    timeframe: "Days 150-300",
    jdMapping: "Partner with Product and Engineering to identify where AI-powered features (recommendations, dynamic content, smart nudges) can accelerate funnel conversion and retention.",
    actions: [
      "Recommendation engine v1: chef brand recommendations based on past orders + similar-subscriber behavior + freshness boost for new brands.",
      "Dynamic site content: hero + featured chefs + dish carousel personalized per signed-in user.",
      "Smart nudges: cart abandonment, plan-upgrade prompts, chef-discovery nudges, all driven by predicted-LTV + propensity.",
      "Per-user reorder predictor: which dish a subscriber is likely to repeat next, surfaced in-app.",
      "Cuisine exploration agent: in-app chat that asks 1-2 questions and steers a new subscriber to their best-fit chef brand.",
      "Pause / cancel intercept: when a user opens the pause flow, an agent surfaces the chef brand they'd miss most + a single-week skip option.",
      "Personalized weekly menu reveal: per-subscriber subject line + body + featured chef tuned by past taste + lifecycle stage.",
      "Eval harness for in-product AI: every recommendation logged with predicted vs observed engagement; weekly model-drift alerts.",
      "A/B test framework that respects subscription-cohort effects (a new feature might lift activation but tank 90-day retention).",
      "Quarterly Growth Product retro: which AI features moved the needle on funnel conversion + retention, which got rolled back.",
    ],
  },
  {
    id: "tooling-enablement",
    icon: "🧱",
    title: "Tooling, Standards & Team Enablement",
    outcome: "Repeatable skills, plugins for popular LLM clients, internal training, and a Growth team that uses AI as a multiplier — not as a side project. The JD asks for AI-native team behavior; this is how to get there.",
    phase: 3,
    timeframe: "Days 90-365",
    jdMapping: "Build repeatable skills or plugins for popular LLM clients to empower your team. Educate and mentor team members to become more AI-Native.",
    actions: [
      "Reusable tool registry: every tool in the chat is also a Claude/ChatGPT plugin and an n8n/Make module the team can pipe into.",
      "Internal AI office hours weekly: drop-in for any Growth team member with a 'can AI help with X' question.",
      "Per-role training: Performance + Creative + Lifecycle + LP + Brand each get a 1-hour intro + a per-role tool playbook.",
      "Internal documentation site: every tool, every workflow, every prompt pattern, indexed and searchable.",
      "Skill-sharing pipeline: any team member can submit a prompt or workflow; reviewed weekly and added to the library if it generalizes.",
      "Standards: prompt versioning, eval coverage requirements, observability metadata expected on every tool call.",
      "Cost-of-AI literacy: every team member sees their own tool-call spend; quarterly review tied to ROI.",
      "Vendor + model selection framework: when to use Claude, ChatGPT, open-source, fine-tune, or RAG — encoded as a decision tree.",
      "Annual AI-readiness review: where the team was vs where it is, what's next, what to deprecate.",
      "External hiring impact: candidates seeing this stack should want to join. The tooling itself becomes a recruiting signal.",
    ],
  },
];
