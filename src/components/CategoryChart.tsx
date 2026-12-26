import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { categoryData } from "@/lib/mockData";

export function CategoryChart() {
  const enriched = categoryData
    .map((c) => ({
      name: c.name,
      fraud: c.fraud,
      legit: c.legit,
      rate: Number(((c.fraud / (c.fraud + c.legit)) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.rate - a.rate);

  const highest = enriched[0];

  return (
    <div className="ledger-card rounded-lg p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[#0f172a]">Fraud rate by category</h3>
          <p className="mt-0.5 text-[12px] text-[#64748b]">
            Percentage of transactions flagged per merchant group
          </p>
        </div>
        <span className="rounded bg-[#eff6ff] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#1d4ed8]">
          Top: {highest.name} ({highest.rate}%)
        </span>
      </div>

      <div className="mt-5 h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={enriched} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
              unit="%"
            />
            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              contentStyle={{
                background: "#0f172a",
                border: "none",
                borderRadius: "6px",
                fontSize: "12px",
                color: "#f8fafc",
              }}
              formatter={(value: number) => [`${value}%`, "Fraud rate"]}
            />
            <Bar dataKey="rate" radius={[4, 4, 0, 0]} maxBarSize={38}>
              {enriched.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.rate >= 10 ? "#be123c" : entry.rate >= 4 ? "#1d4ed8" : "#64748b"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 border-t border-[#eef1f5] pt-3 text-[12px] text-[#64748b]">
        Measuring <span className="font-medium text-[#0f172a]">fraud rate</span> instead of raw
        count exposes high-risk categories like {highest.name} that look smaller in total volume.
      </p>
    </div>
  );
}
