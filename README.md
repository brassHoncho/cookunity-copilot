# Growth Co-Pilot — for CookUnity

Hiring demo for the **CookUnity AI Native Engineer, Growth Marketing** role.

A 40-chef-brand growth observability dashboard across four touchpoints (Paid Acquisition, CRM Lifecycle, Conversion/LP, Brand & Organic). A Claude-backed chat agent grounds every answer in the data, ships **three production-style growth tools live in chat**, narrates the architecture in 90 seconds, and recommends the next move.

## Why this exists

The CookUnity JD asks for an engineer who can write a Python script in the morning, ship a Braze-connected agentic workflow by afternoon, and explain the business impact to a non-technical stakeholder by EOD. Five-to-ten production-grade AI tools live and actively used by the Growth team within four months.

So I built three of them in a weekend, in this app:

- **`generate_ad_variants`** — live ad copy variant generation (Meta / Google / YouTube / email / SMS format-aware), per the JD's Creative Studio responsibility.
- **`nl_to_braze_segment`** — the JD's headline workflow: plain-English audience description → Snowflake SQL + Braze segment payload + audience size estimate + send-time recommendation + draft message, all live.
- **`generate_lp_variants`** — live LP hero variant generation (emotion-led / outcome-led / social-proof-led), per the JD's LP responsibility.

Plus the standard observability layer: 30 days of engagement-share data across 40 chef brands × 4 touchpoints, anomaly alerts (CPL drift, CRM Welcome flow drops, LP test stalls, creative fatigue), and a 9-tool conversational agent across all of it.

## Stack

- **Next.js 16** (App Router) + React 19 + Tailwind v4
- **Vercel AI SDK** + **Anthropic Claude Sonnet 4.6** for the chat agent, generative-UI tool results, and live model calls inside the 3 new tools
- **Recharts** for time-series visualization
- **ElevenLabs** for the 90-second narration
- Seeded JSON dataset of 40 representative chef brands across Italian / Latin / Asian / Plant-Forward / American / French / Caribbean / Specialty verticals (illustrative — not a claim about which chefs CookUnity actually works with)

## Quick start

```bash
cp .env.example .env.local      # add ANTHROPIC_API_KEY (and optionally ELEVENLABS_API_KEY for audio regen)
npm install
npm run seed                    # regenerate data/seed.json
npm run dev                     # http://localhost:3030
```

## Layout

```
app/                   Next.js app router pages + api/chat/ streaming endpoint
components/dashboard/  KPI hero, engagement chart, chef brand leaderboard, alerts, recent inquiries, roadmap, header audio chip
components/chat/       Streaming chat panel + per-tool message renderers
components/chat/messages/
  ChatAdVariants       Renders generate_ad_variants output (per-channel ad copy cards)
  ChatBrazeSegment     Renders nl_to_braze_segment output (SQL + Braze payload + draft message)
  ChatLpVariants       Renders generate_lp_variants output (hero variant cards)
lib/tools.ts           12 Claude tools — 9 data/utility + 3 live growth tools
lib/roadmap.ts         365-day plan mapped to CookUnity JD responsibilities (7 pillars)
data/seed.json         Generated dataset — 40 chef brands (run `npm run seed` to refresh)
public/audio/          ElevenLabs-narrated 90-second growth-architecture walkthrough
scripts/               generate-seed.ts, generate-audio.py, narration.md
```

## The Claude agent

Persona: *"You are an AI-native growth engineer — equal parts engineer and growth practitioner. You write a Python script in the morning, ship a Braze-connected agentic workflow by afternoon, and explain the business impact to a non-technical stakeholder by EOD. Direct, evidence-based, ROI-aware."*

Operating rules baked into the system prompt:
- Call tools to ground every factual claim about a chef brand or campaign
- For creative briefs → `generate_ad_variants` (channel-aware)
- For audience building → `nl_to_braze_segment` (the JD's headline workflow)
- For LP variants → `generate_lp_variants`
- For architecture questions → `play_architecture_walkthrough` and let the audio answer
- 2-4 paragraphs max; end with one concrete next action

## Honest notes

- The 40-chef-brand roster uses representative cuisine-based brand names (Modern Italian — Chef Marco, Korean Comfort — Chef Joon, Plant-Forward — Chef Aria, etc.). They are not a claim about which chefs CookUnity actually works with — wire to the real chef master before production.
- All engagement, inquiry, alert, and trace data is **seeded**, not from real Meta/Google/Braze/Snowflake APIs. The roadmap covers what the production pipelines would look like.
- Storyline anchors (Korean Comfort Meta surge with rising CPM, Coastal Italian Welcome flow drop after segment refresh, Modern Mexican CTR fatigue, Latin Soul LP test stalled, Plant-Forward first-cohort volatility) were chosen to be operationally plausible — not real claims about CookUnity's network performance.
- The 3 new growth tools (`generate_ad_variants`, `nl_to_braze_segment`, `generate_lp_variants`) make **real Claude API calls live** when the user invokes them. The tool output is the model's structured JSON response.

## Built by

Sterling Mull · brasshoncho@gmail.com
