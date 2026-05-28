"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { multiBrandSeries } from "@/lib/data";
import { data } from "@/lib/data";
import { ENGINE_LABEL, ENGINES, type Engine } from "@/lib/types";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

type EngineFilter = Engine | "all";

const ENGINE_TABS: { id: EngineFilter; label: string }[] = [
  { id: "all", label: "All touchpoints" },
  ...ENGINES.map((e) => ({ id: e, label: ENGINE_LABEL[e] })),
];

export function SovChart() {
  const [engine, setEngine] = useState<EngineFilter>("all");
  const brandIds = data.brands.map((b) => b.id);
  const chartData = useMemo(() => multiBrandSeries(engine, brandIds), [engine]);
  const ours = data.brands.find((b) => b.isOurs)!;

  return (
    <Card className="p-5 fade-up fade-up-3">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight">Chef Brand Engagement — 30 days</h2>
            <Badge variant="accent">Live data</Badge>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Daily engagement share across {data.brands.length} chef brands. Higher = larger slice of network volume on that growth touchpoint.
          </p>
        </div>
        <div className="flex gap-1 bg-zinc-900/60 border border-zinc-800 rounded-lg p-1">
          {ENGINE_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setEngine(t.id)}
              className={
                "px-3 py-1 text-xs rounded-md transition-colors " +
                (engine === t.id
                  ? "bg-zinc-700/70 text-white"
                  : "text-zinc-400 hover:text-zinc-200")
              }
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid stroke="#232328" strokeDasharray="3 6" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#52525b"
              fontSize={10}
              tickMargin={8}
              tickFormatter={(d: string) => d.slice(5)}
              minTickGap={24}
            />
            <YAxis
              stroke="#52525b"
              fontSize={10}
              tickMargin={4}
              tickFormatter={(v: number) => `${v}%`}
              domain={[0, "auto"]}
            />
            <Tooltip
              contentStyle={{
                background: "#0f0f12",
                border: "1px solid #2e2e35",
                borderRadius: 8,
                fontSize: 12,
                padding: "8px 12px",
              }}
              labelStyle={{ color: "#a1a1aa", marginBottom: 4 }}
              itemStyle={{ padding: 0 }}
              formatter={(value: number, name: string) => {
                const brand = data.brands.find((b) => b.id === name);
                return [`${value.toFixed(1)}%`, brand?.name ?? name];
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={28}
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: 11, color: "#a1a1aa" }}
              formatter={(value: string) => {
                const brand = data.brands.find((b) => b.id === value);
                return (
                  <span style={{ color: brand?.isOurs ? "#10b981" : "#a1a1aa" }}>
                    {brand?.name ?? value}
                  </span>
                );
              }}
            />
            {data.brands.map((b) => (
              <Line
                key={b.id}
                type="monotone"
                dataKey={b.id}
                stroke={b.color}
                strokeWidth={b.id === ours.id ? 2.5 : 1.5}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
                animationDuration={800}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
