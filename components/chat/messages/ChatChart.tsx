"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { ENGINE_LABEL, type Engine } from "@/lib/types";

type Props = {
  title: string;
  engine: Engine | "all";
  brands: Array<{ id: string; name: string; color: string; isOurs: boolean }>;
  series: Array<Record<string, number | string>>;
};

export function ChatChart({ title, engine, brands, series }: Props) {
  return (
    <div className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs font-medium text-zinc-200">{title}</div>
        <div className="text-[10px] uppercase tracking-wider text-zinc-500">
          {engine === "all" ? "All engines" : ENGINE_LABEL[engine as Engine]}
        </div>
      </div>
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={series} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="#232328" strokeDasharray="3 6" vertical={false} />
            <XAxis dataKey="date" stroke="#52525b" fontSize={9} tickFormatter={(d: string) => d.slice(5)} minTickGap={32} />
            <YAxis stroke="#52525b" fontSize={9} tickFormatter={(v: number) => `${Math.round(v)}%`} />
            <Tooltip
              contentStyle={{ background: "#0f0f12", border: "1px solid #2e2e35", borderRadius: 8, fontSize: 11 }}
              labelStyle={{ color: "#a1a1aa" }}
              formatter={(v: number, name: string) => {
                const b = brands.find((x) => x.id === name);
                return [`${v.toFixed(1)}%`, b?.name ?? name];
              }}
            />
            {brands.length > 1 && (
              <Legend
                verticalAlign="bottom"
                height={20}
                iconType="circle"
                iconSize={6}
                wrapperStyle={{ fontSize: 10, color: "#a1a1aa" }}
                formatter={(v: string) => {
                  const b = brands.find((x) => x.id === v);
                  return <span style={{ color: b?.isOurs ? "#10b981" : "#a1a1aa" }}>{b?.name ?? v}</span>;
                }}
              />
            )}
            {brands.map((b) => (
              <Line
                key={b.id}
                type="monotone"
                dataKey={b.id}
                stroke={b.color}
                strokeWidth={b.isOurs ? 2.2 : 1.5}
                dot={false}
                activeDot={{ r: 3, strokeWidth: 0 }}
                animationDuration={500}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
