import seed from "../data/seed.json";
import type { SeedData, Engine, Brand } from "./types";

export const data = seed as SeedData;

export function brand(id: string): Brand {
  const b = data.brands.find((x) => x.id === id);
  if (!b) throw new Error(`Unknown brand: ${id}`);
  return b;
}

export function engineSeries(engine: Engine) {
  const s = data.series.find((x) => x.engine === engine);
  if (!s) throw new Error(`No series for engine: ${engine}`);
  return s;
}

/**
 * SOV time series for a single brand across one engine (or aggregate of all engines).
 */
export function sovTimeseries(brandId: string, engine: Engine | "all") {
  if (engine === "all") {
    const map = new Map<string, number>();
    for (const s of data.series) {
      for (const d of s.days) {
        map.set(d.date, (map.get(d.date) ?? 0) + (d.sov[brandId] ?? 0));
      }
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, total]) => ({ date, sov: +(total / data.series.length).toFixed(2) }));
  }
  const s = engineSeries(engine);
  return s.days.map((d) => ({ date: d.date, sov: d.sov[brandId] ?? 0 }));
}

/**
 * Multi-brand chart data: one row per day, one column per brandId.
 */
export function multiBrandSeries(engine: Engine | "all", brandIds: string[]) {
  if (engine === "all") {
    const dateMap = new Map<string, Record<string, number>>();
    for (const s of data.series) {
      for (const d of s.days) {
        const row = dateMap.get(d.date) ?? {};
        for (const bid of brandIds) row[bid] = (row[bid] ?? 0) + (d.sov[bid] ?? 0);
        dateMap.set(d.date, row);
      }
    }
    return Array.from(dateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, row]) => {
        const out: Record<string, number | string> = { date };
        for (const bid of brandIds) out[bid] = +((row[bid] ?? 0) / data.series.length).toFixed(2);
        return out;
      });
  }
  const s = engineSeries(engine);
  return s.days.map((d) => {
    const out: Record<string, number | string> = { date: d.date };
    for (const bid of brandIds) out[bid] = d.sov[bid] ?? 0;
    return out;
  });
}

/**
 * Latest SOV per brand on a given engine (or averaged across all).
 */
export function leaderboard(engine: Engine | "all") {
  const last: Record<string, number> = {};
  const prev: Record<string, number> = {};
  if (engine === "all") {
    for (const s of data.series) {
      const lastDay = s.days[s.days.length - 1];
      const prevDay = s.days[s.days.length - 8] ?? s.days[0];
      for (const b of data.brands) {
        last[b.id] = (last[b.id] ?? 0) + (lastDay.sov[b.id] ?? 0);
        prev[b.id] = (prev[b.id] ?? 0) + (prevDay.sov[b.id] ?? 0);
      }
    }
    for (const k of Object.keys(last)) { last[k] /= data.series.length; prev[k] /= data.series.length; }
  } else {
    const s = engineSeries(engine);
    const lastDay = s.days[s.days.length - 1];
    const prevDay = s.days[s.days.length - 8] ?? s.days[0];
    for (const b of data.brands) {
      last[b.id] = lastDay.sov[b.id] ?? 0;
      prev[b.id] = prevDay.sov[b.id] ?? 0;
    }
  }
  return data.brands
    .map((b) => ({
      brand: b,
      sov: +last[b.id].toFixed(2),
      delta: +(last[b.id] - prev[b.id]).toFixed(2),
    }))
    .sort((a, b) => b.sov - a.sov);
}

/**
 * Lightweight per-brand series for sparklines: avg across engines, just the value.
 */
export function brandSparkline(brandId: string) {
  return sovTimeseries(brandId, "all").map((d) => ({ v: d.sov }));
}

/**
 * Aggregate stats for the hero strip.
 */
export function heroStats(brandId: string) {
  // Latest avg across engines
  const lb = leaderboard("all");
  const me = lb.find((x) => x.brand.id === brandId)!;
  const rank = lb.findIndex((x) => x.brand.id === brandId) + 1;

  // Citation count from prompts
  const citations = data.prompts.reduce((acc, p) => {
    return acc + p.citations.filter((c) => c.brandId === brandId).length;
  }, 0);

  // Average mention position when mentioned
  const mentions = data.prompts.flatMap((p) =>
    p.mentions.filter((m) => m.brandId === brandId).map((m) => m.position)
  );
  const avgPos = mentions.length
    ? +(mentions.reduce((a, b) => a + b, 0) / mentions.length).toFixed(2)
    : 0;

  return { sov: me.sov, delta: me.delta, rank, citations, avgPos };
}
