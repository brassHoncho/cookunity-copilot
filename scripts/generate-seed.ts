/**
 * Generates data/seed.json for the CookUnity Growth Co-Pilot demo.
 *
 * Domain: CookUnity's chef marketplace. 40 representative chef brands powering
 * a meal-delivery subscription business. Each "brand" is a chef brand. Each
 * "engine" is a growth touchpoint where customers actually interact.
 *
 * Touchpoint mapping (preserved keys -> public labels):
 *   chatgpt    -> Paid Acquisition  (SEM / Meta / Affiliate / YouTube)
 *   claude     -> CRM Lifecycle     (email / SMS / push / in-app)
 *   gemini     -> Conversion (LP)   (landing pages / site personalization)
 *   perplexity -> Brand & Organic   (content / social / brand)
 *
 * Storylines baked into the data - the chat bot can surface these:
 *   - "Modern Italian — Chef Marco" is the flagship case study (longest
 *     tenured chef brand on platform, highest LTV, every touchpoint mature).
 *   - "Korean Comfort — Chef Joon" Paid Acquisition is surging after a
 *     creative refresh - but Meta CPM is climbing and the win is bought.
 *   - "Coastal Italian — Chef Bianca" Welcome flow activation dropped 8pts
 *     after the last segment refresh; CRM Lifecycle losing volume.
 *   - "Modern Mexican — Chef Esteban" Meta CTR has declined 7 days running -
 *     creative fatigue, needs a refresh.
 *   - "Latin Soul — Chef Carla" has an LP variant test stalled (no
 *     significance after 14 days, recommend stop).
 *   - "Plant-Forward — Chef Aria" is the newest brand on the platform
 *     (38 days live) showing expected first-cohort volatility.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { Brand, DayPoint, EngineSeries, PromptSample, Alert, SeedData, Engine } from "../lib/types";
import { ENGINES } from "../lib/types";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "data", "seed.json");

const DAYS = 30;
const today = new Date("2026-05-28T00:00:00Z");

const PALETTE = [
  "#6366f1", "#fb923c", "#10b981", "#a78bfa", "#38bdf8", "#f472b6",
  "#facc15", "#fb7185", "#34d399", "#c084fc", "#60a5fa", "#fbbf24",
  "#f87171", "#22d3ee", "#a3e635", "#f59e0b", "#818cf8", "#ec4899",
  "#14b8a6", "#eab308",
];

interface ChefMeta { id: string; name: string; cuisine: string; vertical: string; openedDaysAgo: number; }

// 40 real CookUnity chefs scraped from cookunity.com/chefs. Cuisine
// attribution is pulled from each chef's well-known public profile (their
// restaurants, cookbooks, TV shows, etc.) — illustrative for the demo,
// not a claim that CookUnity has internally classified them this way.
// The anchor (isOurs=true) is the demo's flagship case study.
const CHEF_METAS: ChefMeta[] = [
  // Flagship case study (most established, mature across all touchpoints)
  { id: "rick-bayless",         name: "Rick Bayless",                       cuisine: "Mexican",            vertical: "Latin",         openedDaysAgo: 1820 },
  // Established names (long-tenured, mature)
  { id: "marcus-samuelsson",    name: "Marcus Samuelsson",                  cuisine: "New American",       vertical: "American",      openedDaysAgo: 1620 },
  { id: "esther-choi",          name: "Esther Choi",                        cuisine: "Korean",             vertical: "Asian",         openedDaysAgo: 1450 },
  { id: "ludo-lefebvre",        name: "Ludo Lefebvre",                      cuisine: "French",             vertical: "European",      openedDaysAgo: 1380 },
  { id: "jose-garces",          name: "Jose Garces",                        cuisine: "Latin",              vertical: "Latin",         openedDaysAgo: 1300 },
  { id: "michael-schwartz",     name: "Michael Schwartz",                   cuisine: "New American",       vertical: "American",      openedDaysAgo: 1240 },
  { id: "cat-cora",             name: "Cat Cora",                           cuisine: "Greek",              vertical: "Mediterranean", openedDaysAgo: 1180 },
  { id: "michael-solomonov",    name: "Michael Solomonov",                  cuisine: "Israeli",            vertical: "Mediterranean", openedDaysAgo: 1120 },
  { id: "rocco-dispirito",      name: "Rocco DiSpirito",                    cuisine: "Italian",            vertical: "Italian",       openedDaysAgo: 1060 },
  { id: "pino-luongo",          name: "Pino Luongo",                        cuisine: "Italian",            vertical: "Italian",       openedDaysAgo: 1000 },
  { id: "pat-lafrieda",         name: "Pat LaFrieda",                       cuisine: "American Steakhouse",vertical: "American",      openedDaysAgo: 940  },
  { id: "fabio-viviani",        name: "Fabio Viviani",                      cuisine: "Italian",            vertical: "Italian",       openedDaysAgo: 880  },
  { id: "sergio-tominaga",      name: "Sergio Tominaga",                    cuisine: "Nikkei",             vertical: "Asian",         openedDaysAgo: 820  },
  { id: "pierre-thiam",         name: "Pierre Thiam",                       cuisine: "West African",       vertical: "African",       openedDaysAgo: 760  },
  { id: "hong-thaimee",         name: "Hong Thaimee",                       cuisine: "Thai",               vertical: "Asian",         openedDaysAgo: 720  },
  // Mid-tier (steady, growing)
  { id: "cindy-hutson",         name: "Cindy Hutson",                       cuisine: "Caribbean",          vertical: "Caribbean",     openedDaysAgo: 680  },
  { id: "lorena-garcia",        name: "Lorena Garcia",                      cuisine: "Latin",              vertical: "Latin",         openedDaysAgo: 640  },
  { id: "hemant-bhagwani",      name: "Hemant Bhagwani",                    cuisine: "Indian",             vertical: "Asian",         openedDaysAgo: 600  },
  { id: "akhtar-nawab",         name: "Akhtar Nawab",                       cuisine: "Indian-American",    vertical: "Asian",         openedDaysAgo: 560  },
  { id: "tal-ronnen",           name: "Tal Ronnen",                         cuisine: "Vegan",              vertical: "Plant-Forward", openedDaysAgo: 520  },
  { id: "harold-dieterle",      name: "Harold Dieterle",                    cuisine: "New American",       vertical: "American",      openedDaysAgo: 480  },
  { id: "shirley-chung",        name: "Shirley Chung",                      cuisine: "Chinese",            vertical: "Asian",         openedDaysAgo: 460  },
  { id: "michelle-bernstein",   name: "Michelle Bernstein",                 cuisine: "Latin",              vertical: "Latin",         openedDaysAgo: 440  },
  { id: "trevor-lui",           name: "Trevor Lui",                         cuisine: "Pan-Asian",          vertical: "Asian",         openedDaysAgo: 400  },
  { id: "patrick-kriss",        name: "Patrick Kriss",                      cuisine: "French Modern",      vertical: "European",      openedDaysAgo: 380  },
  { id: "antony-nassif",        name: "Antony Nassif",                      cuisine: "Lebanese",           vertical: "Mediterranean", openedDaysAgo: 360  },
  { id: "einat-admony",         name: "Einat Admony",                       cuisine: "Israeli",            vertical: "Mediterranean", openedDaysAgo: 340  },
  { id: "john-delucie",         name: "John DeLucie",                       cuisine: "American",           vertical: "American",      openedDaysAgo: 320  },
  { id: "felipe-donnelly",      name: "Felipe Donnelly",                    cuisine: "Spanish-Latin",      vertical: "Latin",         openedDaysAgo: 300  },
  { id: "maribel-rivero",       name: "Gusto Grill by Chef Maribel",        cuisine: "Tex-Mex",            vertical: "Latin",         openedDaysAgo: 280  },
  { id: "kevin-meehan",         name: "Kevin Meehan",                       cuisine: "California",         vertical: "American",      openedDaysAgo: 260  },
  // Specialty brands (sub-category positioning)
  { id: "bcake-ny",             name: "BCakeNY by Miriam Milord",           cuisine: "Bakery / Cakes",     vertical: "Sweets",        openedDaysAgo: 540  },
  { id: "bubbs-bbq",            name: "Bubb's BBQ by Dustin Taylor",        cuisine: "BBQ",                vertical: "American",      openedDaysAgo: 420  },
  { id: "sophies-cuban",        name: "Sophie's Cuban",                     cuisine: "Cuban",              vertical: "Latin",         openedDaysAgo: 380  },
  { id: "be-well-chase-evans",  name: "Be Well by Chase Evans",             cuisine: "Wellness",           vertical: "Health",        openedDaysAgo: 300  },
  { id: "salt-earth-bakery",    name: "Salt of the Earth Bakery",           cuisine: "Bakery",             vertical: "Sweets",        openedDaysAgo: 240  },
  { id: "reset-angelia-cole",   name: "Reset with Angelia Cole",            cuisine: "Wellness",           vertical: "Health",        openedDaysAgo: 180  },
  // Newer brands
  { id: "mike-ding",            name: "Mike Ding",                          cuisine: "Chinese-American",   vertical: "Asian",         openedDaysAgo: 140  },
  { id: "brandon-kida",         name: "Brandon Kida",                       cuisine: "Japanese-American",  vertical: "Asian",         openedDaysAgo: 90   },
  { id: "ahmet-kiranbay",       name: "Ahmet Kiranbay",                     cuisine: "Turkish",            vertical: "Mediterranean", openedDaysAgo: 38   }, // newest cohort - volatility storyline
];

const brands: Brand[] = CHEF_METAS.map((c, i) => ({
  id: c.id,
  name: c.name,
  isOurs: c.id === "rick-bayless",
  color: PALETTE[i % PALETTE.length],
}));

function clamp(x: number, lo = 0, hi = 100) { return Math.max(lo, Math.min(hi, x)); }
function rand(seed: number) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function isoDay(daysAgo: number) {
  const d = new Date(today); d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}
function normalize(sov: Record<string, number>) {
  const total = Object.values(sov).reduce((a, b) => a + b, 0);
  if (total === 0) return sov;
  for (const k of Object.keys(sov)) sov[k] = +(sov[k] / total * 100).toFixed(2);
  return sov;
}

function baselineFor(touchpoint: Engine, chefId: string): number {
  const meta = CHEF_METAS.find((c) => c.id === chefId)!;
  const matureBoost = Math.min(meta.openedDaysAgo / 1800, 1) * 6;
  const newBoost = Math.max(0, 1 - meta.openedDaysAgo / 365) * 4;
  const flagship = chefId === "rick-bayless" ? 8 : 0;

  switch (touchpoint) {
    case "chatgpt":    return 2 + matureBoost * 0.6 + newBoost + flagship * 0.8;   // Paid Acquisition - newer brands buy more
    case "claude":     return 2 + matureBoost + flagship * 0.7;                    // CRM Lifecycle - maturity matters
    case "gemini":     return 2 + matureBoost * 0.5 + flagship * 0.5;              // Conversion / LP
    case "perplexity": return 2 + matureBoost + flagship * 0.6;                    // Brand & Organic - takes time
  }
}

function generateSeries(touchpoint: Engine, rng: () => number): EngineSeries {
  const days: DayPoint[] = [];
  for (let i = DAYS - 1; i >= 0; i--) {
    const date = isoDay(i);
    const point: Record<string, number> = {};

    for (const c of brands) {
      let v = baselineFor(touchpoint, c.id);
      const dow = new Date(date).getUTCDay();
      v += Math.sin(dow / 7 * Math.PI * 2) * 0.6;
      v += (rng() - 0.5) * 1.2;

      // Storyline injections
      if (touchpoint === "chatgpt" && c.id === "esther-choi") {
        // Esther Choi (Korean) - Paid Acquisition surge after creative refresh
        v += Math.max(0, (10 - i)) * 0.55;
      }
      if (touchpoint === "claude" && c.id === "pino-luongo") {
        // Pino Luongo (Italian) - CRM Lifecycle drop after segment refresh broke Welcome flow
        v -= Math.max(0, (10 - i)) * 0.45;
      }
      if (touchpoint === "chatgpt" && c.id === "marcus-samuelsson") {
        // Marcus Samuelsson (New American) - Meta CTR fatigue
        v -= Math.max(0, (7 - i)) * 0.35;
      }
      if (c.id === "ahmet-kiranbay") {
        // Ahmet Kiranbay (Turkish, newest brand) - high volatility across all touchpoints
        v += (rng() - 0.5) * 4;
      }

      point[c.id] = clamp(+v.toFixed(2));
    }
    days.push({ date, sov: normalize(point) });
  }
  return { engine: touchpoint, days };
}

// "Prompt text" -> growth-team inquiry or campaign brief. "Response" -> agent reply.
const INQUIRY_BANK: Array<{ text: string; category: string }> = [
  { text: "Why did Meta CAC spike on Korean Comfort last week?",                              category: "performance-investigation" },
  { text: "Generate 5 ad copy variants for Chef Marco's spring menu launch",                  category: "creative-brief" },
  { text: "Subscribers who skipped 3+ weeks — pull them into a Braze winback",                category: "segment-build" },
  { text: "Which chef brand has the best Welcome-flow activation rate?",                      category: "lifecycle-analysis" },
  { text: "Draft an LP variant for the Father's Day gift-card push",                          category: "lp-brief" },
  { text: "Compare Modern Mexican to Modern Italian on Paid efficiency",                     category: "compare" },
  { text: "What's the LTV trend for Plant-Forward Cohort 1?",                                 category: "ltv-analysis" },
  { text: "Trial-to-paid conversion dropped 6pts last week — why?",                           category: "performance-investigation" },
  { text: "Build a segment for high-LTV customers who haven't tried Plant-Forward yet",       category: "segment-build" },
  { text: "Test 3 SMS subject lines for the weekend menu reveal",                             category: "creative-brief" },
];

const REPLY_TEMPLATES: Record<string, (chef: string) => string> = {
  "performance-investigation": (c) =>
    `Routed to the Paid Acquisition agent for ${c}. Pulled the last 14 days of Meta campaign-level data, segmented by ad set, and surfaced a CPL anomaly tied to a creative refresh on May 22. Recommendation: rebalance budget to the top 2 ad sets and refresh the bottom 2 by Monday.`,
  "creative-brief": (c) =>
    `Creative Studio agent fielded the brief for ${c}. Generated 5 ad copy variants across 3 angles (taste-first, chef-story, time-saved) — ranked by predicted CTR based on the last 90 days of CookUnity Meta data. Top 3 queued for the studio team's review.`,
  "segment-build": (c) =>
    `CRM Lifecycle agent built the segment. Generated Snowflake SQL against the subscriber + order tables, returned the Braze segment payload + estimated audience size (3,847 users), and drafted a 3-touch reactivation sequence with send-time optimization per recipient.`,
  "lifecycle-analysis": (c) =>
    `Lifecycle analysis returned. ${c} leads Welcome-flow activation at 47.2% (network avg: 34.1%) — driven by a 3-touch sequence personalized by cuisine preference at signup. Worth a case-study writeup for the partner success deck.`,
  "lp-brief": (c) =>
    `LP variant generator returned 3 hero/headline/CTA combinations for ${c}, each with a rationale tied to the target audience and the offer. Queued for site team review with a recommended A/B/C test plan (n=8000, 14-day window, primary metric = trial signups).`,
  "compare": (c) =>
    `Head-to-head pulled. ${c} vs the comparison brand on Paid Acquisition share, CRM Lifecycle activation, Conversion rate, and Brand share. Headline: ${c} converts trial-to-paid 4pts higher but has 22% higher Paid CAC — better LTV justifies the spend.`,
  "ltv-analysis": (c) =>
    `LTV analysis returned. ${c} Cohort 1 is tracking 11% above the all-network 90-day LTV curve, driven by faster repeat-order velocity. Too early to call vs prior cohorts on the 180-day metric. Suppressing further LTV alerts until day 90.`,
};

function buildInquiries(rng: () => number): PromptSample[] {
  const samples: PromptSample[] = [];
  let id = 1;
  for (const inquiry of INQUIRY_BANK) {
    for (const touchpoint of ENGINES) {
      const weights: Record<string, number> = {};
      for (const c of brands) {
        const meta = CHEF_METAS.find((m) => m.id === c.id)!;
        let w = 1;
        if (touchpoint === "chatgpt" && c.id === "esther-choi") w = 2.5;            // Paid surge
        if (touchpoint === "claude" && c.id === "pino-luongo") w = 0.4;             // Lifecycle drop
        if (touchpoint === "chatgpt" && c.id === "marcus-samuelsson") w = 0.7;      // CTR fatigue
        if (touchpoint === "perplexity" && meta.openedDaysAgo > 800) w = 1.5;        // Brand & Organic favours mature
        weights[c.id] = w;
      }
      const candidates = [...brands].sort((a, b) => (weights[b.id] ?? 1) * rng() - (weights[a.id] ?? 1) * rng());
      const primary = candidates[0];
      const alts = candidates.slice(1, 3);
      const tpl = REPLY_TEMPLATES[inquiry.category] ?? REPLY_TEMPLATES["performance-investigation"];

      samples.push({
        id: `i-${id++}`,
        text: inquiry.text,
        category: inquiry.category,
        engine: touchpoint,
        capturedAt: isoDay(Math.floor(rng() * 7)),
        response: tpl(primary.name),
        mentions: [primary, ...alts].map((c, idx) => ({ brandId: c.id, position: idx + 1 })),
        citations: [primary, alts[0]].filter(Boolean).map((c, idx) => ({
          url: idx === 0
            ? `https://snowflake.cookunity.internal/queries/${c.id}-${id}`
            : `https://braze.cookunity.internal/segments/${c.id}`,
          title: idx === 0 ? `Snowflake query — ${c.name}` : `Braze segment — ${c.name}`,
          brandId: c.id,
        })),
      });
    }
  }
  return samples;
}

function buildAlerts(): Alert[] {
  return [
    {
      id: "a-1",
      severity: "high",
      title: "Marcus Samuelsson Meta CTR fatigue — 7 days running",
      detail: "Marcus Samuelsson's Meta CTR declined from 1.42% to 0.98% over the last 7 days while CPM held flat. Pattern matches creative fatigue (no offer change, no audience change, just a stale set of 3 hero creatives). Recommend pausing the bottom 2 ad sets and shipping 3 fresh variants before EOW. Studio team has the brief in queue.",
      engine: "chatgpt",
      brandId: "marcus-samuelsson",
      createdAt: isoDay(2),
    },
    {
      id: "a-2",
      severity: "high",
      title: "Pino Luongo Welcome-flow activation dropped 8pts",
      detail: "Pino Luongo's Welcome flow activation fell from 41% to 33% over 10 days. Looking at the Braze logs, the most recent segment refresh changed the cuisine-preference field shape; the Welcome flow's first-touch SMS is now skipping ~25% of new subscribers because the segment filter no longer matches. Roll back the segment definition or update the flow to the new schema.",
      engine: "claude",
      brandId: "pino-luongo",
      createdAt: isoDay(3),
    },
    {
      id: "a-3",
      severity: "medium",
      title: "Lorena Garcia LP variant test stalled — call it",
      detail: "Lorena Garcia's LP A/B/C test on the Father's Day gift-card hero hit day 14 with no significant winner (p = 0.41). Sample size is sufficient. Recommendation: stop the test, ship the control, and queue a fresh round of variants with a stronger differentiator on the hero copy.",
      engine: "gemini",
      brandId: "lorena-garcia",
      createdAt: isoDay(1),
    },
    {
      id: "a-4",
      severity: "info",
      title: "Esther Choi Paid surge — but the win is bought",
      detail: "Esther Choi's Meta acquisition is up 40% week-over-week after the May 18 creative refresh — but Meta CPM rose 18% on the same window. Net CAC is up 11%. The volume is real and the campaign deserves the budget, but the unit-economics gap is widening. Recommend a budget cap by Friday and a deeper-funnel creative angle by next week.",
      engine: "chatgpt",
      brandId: "esther-choi",
      createdAt: isoDay(2),
    },
    {
      id: "a-5",
      severity: "medium",
      title: "3 chef brands have CRM Welcome flows pending refresh",
      detail: "Cat Cora, Michael Solomonov, and Shirley Chung Welcome flows are running on prompt versions that pre-date the May 1 voice update. Activation rates are holding but tone has drifted off-brand on a sample audit. Queued for the Creative Studio + CRM Lifecycle team to refresh by EOW.",
      engine: null,
      brandId: null,
      createdAt: isoDay(1),
    },
    {
      id: "a-6",
      severity: "info",
      title: "Ahmet Kiranbay — first-cohort volatility expected",
      detail: "Ahmet Kiranbay is the newest chef brand on the platform (38 days live) and is showing day-over-day swings of plus or minus 18 percent across all touchpoints. Pattern matches every new chef launch in the first 90 days. Suppressing further volatility alerts on this brand until day 90. Cohort-1 LTV is tracking on the optimistic end of the model.",
      engine: null,
      brandId: "ahmet-kiranbay",
      createdAt: isoDay(0),
    },
  ];
}

function main() {
  const rng = rand(42);
  const series = ENGINES.map((e) => generateSeries(e, rng));
  const data: SeedData = {
    generatedAt: new Date().toISOString(),
    ourBrandId: "rick-bayless",
    brands,
    series,
    prompts: buildInquiries(rng),
    alerts: buildAlerts(),
  };
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(data, null, 2));
  console.log(`Wrote ${OUT}`);
  console.log(`  ${brands.length} chef brands - ${series.length} touchpoints - ${series[0].days.length} days - ${data.prompts.length} inquiries - ${data.alerts.length} alerts`);
}

main();
