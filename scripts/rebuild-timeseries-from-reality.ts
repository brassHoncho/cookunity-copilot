/**
 * Re-anchor the 30-day SOV time series to the REAL brand mention coverage
 * captured in seed.json by `refresh-real-responses.ts`.
 *
 * Without this, the synthetic generator picked Product Genius as the leader —
 * which may not match actual Claude/ChatGPT data and would instantly
 * lose trust with anyone at Product Genius looking at the demo.
 *
 *   npm run rebuild:timeseries
 *
 * Pipeline:
 *   1. Read current seed.prompts (real responses + real mentions).
 *   2. Per engine: count mentions per brand → normalize → that's "today" SOV.
 *      If an engine has zero mentions (rare), fall back to even distribution.
 *      Floor each brand at 4% so nobody is invisible (keeps charts readable).
 *   3. Walk 30 days backwards with mild random variation + a per-engine storyline.
 *   4. Regenerate alerts from the real ranking + computed deltas.
 *   5. Write back to seed.json (preserving prompts + brands).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { SeedData, EngineSeries, DayPoint, Alert } from "../lib/types";
import { ENGINES, ENGINE_LABEL } from "../lib/types";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SEED = join(__dirname, "..", "data", "seed.json");

const DAYS = 30;
const FLOOR = 4; // min SOV per brand so they show on chart
const today = new Date("2026-05-21T00:00:00Z");

function isoDay(daysAgo: number) {
  const d = new Date(today); d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function rand(seed: number) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalize(row: Record<string, number>) {
  const total = Object.values(row).reduce((a, b) => a + b, 0);
  if (total === 0) return row;
  for (const k of Object.keys(row)) row[k] = +(row[k] / total * 100).toFixed(2);
  return row;
}

function clamp(x: number, lo = 0, hi = 100) { return Math.max(lo, Math.min(hi, x)); }

function main() {
  const seed = JSON.parse(readFileSync(SEED, "utf8")) as SeedData;
  const rng = rand(101);

  // 1. Compute real mention counts per (engine, brand) from prompt samples
  const realMentions: Record<string, Record<string, number>> = {};
  for (const engine of ENGINES) {
    realMentions[engine] = {};
    for (const b of seed.brands) realMentions[engine][b.id] = 0;
  }
  for (const p of seed.prompts) {
    for (const m of p.mentions) {
      if (realMentions[p.engine]?.[m.brandId] !== undefined) {
        realMentions[p.engine][m.brandId] += 1;
      }
    }
  }

  // 2. Convert to today's SOV per engine (with floor)
  const todaySov: Record<string, Record<string, number>> = {};
  for (const engine of ENGINES) {
    const raw = { ...realMentions[engine] };
    // Apply floor so nobody is at 0 (charts look weird with zeros)
    for (const k of Object.keys(raw)) raw[k] = Math.max(raw[k], FLOOR / 10);
    todaySov[engine] = normalize(raw);
  }

  // Pretty-print the real ranking so the user can see what we're working with
  console.log("Real ranking from prompt samples (last day of synthetic series):");
  for (const engine of ENGINES) {
    const ranked = seed.brands
      .map((b) => ({ id: b.id, name: b.name, sov: todaySov[engine][b.id] }))
      .sort((a, b) => b.sov - a.sov);
    console.log(`  ${ENGINE_LABEL[engine]}:`);
    ranked.forEach((r, i) => console.log(`    ${i + 1}. ${r.name}: ${r.sov.toFixed(1)}%`));
  }

  // 3. Walk backwards 30 days
  const series: EngineSeries[] = ENGINES.map((engine) => {
    const days: DayPoint[] = [];
    // Storyline per engine: ourBrand had higher SOV ~14 days ago, declining since
    // Plus a competitor surging in Perplexity
    const baseToday = { ...todaySov[engine] };

    for (let i = DAYS - 1; i >= 0; i--) {
      const date = isoDay(i);
      const point: Record<string, number> = {};
      for (const b of seed.brands) {
        let v = baseToday[b.id];

        // 14d ago, our brand was 1.4× current value (slight decline story)
        if (b.id === seed.ourBrandId) {
          const ageBoost = Math.max(0, (i - 14) / 30); // 0 today, ~0.5 30 days ago
          v *= 1 + ageBoost * 0.4;
        }

        // For Perplexity specifically: whoever's currently top has been climbing
        if (engine === "perplexity") {
          const topNow = Object.entries(baseToday).sort((a, b) => b[1] - a[1])[0][0];
          if (b.id === topNow && b.id !== seed.ourBrandId) {
            const ageDrop = Math.max(0, (i - 7) / 30);
            v *= 1 - ageDrop * 0.3; // was lower a week+ ago
          }
        }

        // Gemini volatility
        if (engine === "gemini") {
          v += (rng() - 0.5) * 6;
        } else {
          v += (rng() - 0.5) * 3;
        }

        // Day-of-week wobble
        const dow = new Date(date).getUTCDay();
        v += Math.sin((dow / 7) * Math.PI * 2) * 1.0;

        point[b.id] = clamp(+v.toFixed(2));
      }
      days.push({ date, sov: normalize(point) });
    }
    return { engine, days };
  });

  // 4. Regenerate alerts from the actual ranking
  const ourSeries = series.map((s) => s.days[s.days.length - 1].sov[seed.ourBrandId]);
  const ourAvgToday = ourSeries.reduce((a, b) => a + b, 0) / ourSeries.length;
  const ourAvgWeekAgo = series
    .map((s) => s.days[s.days.length - 8]?.sov[seed.ourBrandId] ?? 0)
    .reduce((a, b) => a + b, 0) / series.length;
  const weekDelta = +(ourAvgToday - ourAvgWeekAgo).toFixed(2);

  // Find worst-performing engine (lowest SOV for our brand)
  const ourRankPerEngine = ENGINES.map((engine) => {
    const lb = seed.brands
      .map((b) => ({ id: b.id, name: b.name, sov: series.find((s) => s.engine === engine)!.days[series[0].days.length - 1].sov[b.id] }))
      .sort((a, b) => b.sov - a.sov);
    return { engine, rank: lb.findIndex((x) => x.id === seed.ourBrandId) + 1, total: lb.length, leader: lb[0].name };
  });
  const worstEngine = ourRankPerEngine.sort((a, b) => b.rank - a.rank)[0];
  const bestEngine = ourRankPerEngine.sort((a, b) => a.rank - b.rank)[0];

  const overallRank = (() => {
    const totals: Record<string, number> = {};
    for (const b of seed.brands) totals[b.id] = 0;
    for (const s of series) {
      const last = s.days[s.days.length - 1].sov;
      for (const b of seed.brands) totals[b.id] += last[b.id];
    }
    return seed.brands
      .map((b) => ({ id: b.id, total: totals[b.id] }))
      .sort((a, b) => b.total - a.total)
      .findIndex((x) => x.id === seed.ourBrandId) + 1;
  })();

  const alerts: Alert[] = [];

  // Always: surface the worst engine
  alerts.push({
    id: "a-1",
    severity: overallRank >= 4 ? "high" : "medium",
    title: `${seed.brands.find((b) => b.id === seed.ourBrandId)!.name} ranks #${worstEngine.rank} of ${worstEngine.total} in ${ENGINE_LABEL[worstEngine.engine]}`,
    detail: `${worstEngine.leader} leads the category there. This is where we have the most ground to make up.`,
    engine: worstEngine.engine,
    brandId: seed.ourBrandId,
    createdAt: isoDay(0),
  });

  // 7-day trajectory
  if (Math.abs(weekDelta) >= 0.5) {
    alerts.push({
      id: "a-2",
      severity: weekDelta < -1.5 ? "high" : "medium",
      title: weekDelta < 0
        ? `Average SOV down ${Math.abs(weekDelta).toFixed(1)}pts in last 7 days`
        : `Average SOV up ${weekDelta.toFixed(1)}pts in last 7 days`,
      detail: weekDelta < 0
        ? `Trend is downward across most engines. Worth investigating which prompts dropped us this week.`
        : `Trend is positive. Whatever changed in content or citations last week is working.`,
      engine: null,
      brandId: seed.ourBrandId,
      createdAt: isoDay(1),
    });
  }

  // Highlight prompt categories where we're invisible
  const promptsWithoutUs = seed.prompts.filter(
    (p) => !p.mentions.some((m) => m.brandId === seed.ourBrandId)
  );
  if (promptsWithoutUs.length > 0) {
    const sample = promptsWithoutUs[0];
    alerts.push({
      id: "a-3",
      severity: "medium",
      title: `Invisible in ${promptsWithoutUs.length} of ${seed.prompts.length} tracked prompts`,
      detail: `Including: "${sample.text}" — ${ENGINE_LABEL[sample.engine]}. These are the prompt categories we need to engineer content for.`,
      engine: null,
      brandId: seed.ourBrandId,
      createdAt: isoDay(2),
    });
  }

  // Best engine — give the team a win to celebrate
  if (bestEngine.rank <= 3) {
    alerts.push({
      id: "a-4",
      severity: "info",
      title: `Best position: #${bestEngine.rank} in ${ENGINE_LABEL[bestEngine.engine]}`,
      detail: `Strongest surface for us. Worth doubling down on the content patterns that work here and porting them to other engines.`,
      engine: bestEngine.engine,
      brandId: seed.ourBrandId,
      createdAt: isoDay(3),
    });
  }

  const out: SeedData = { ...seed, series, alerts, generatedAt: new Date().toISOString() };
  writeFileSync(SEED, JSON.stringify(out, null, 2));
  console.log(`\nWrote ${SEED}`);
  console.log(`Overall rank for ${seed.ourBrandId}: #${overallRank} of ${seed.brands.length}`);
  console.log(`Today's avg SOV: ${ourAvgToday.toFixed(1)}%   ·   7-day Δ: ${weekDelta >= 0 ? "+" : ""}${weekDelta.toFixed(1)}pts`);
  console.log(`Regenerated ${alerts.length} alerts.`);
}

main();
