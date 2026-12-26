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
import { useTheme } from "@/lib/theme-context";

export function CategoryChart() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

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
          <h3 className="text-[14px] font-semibold text-[var(--fs-ink)]">Fraud rate by category</h3>
          <p className="mt-0.5 text-[12px] text-[var(--fs-muted)]">
            Percentage of transactions flagged per merchant group
          </p>
        </div>
        <span className="rounded bg-[var(--fs-cobalt-soft)] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--fs-cobalt)]">
          Top: {highest.name} ({highest.rate}%)
        </span>
      </div>

      <div className="mt-5 h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={enriched} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke={isDark ? "#262f3b" : "#edf0f5"}
            />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: isDark ? "#8494a7" : "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: isDark ? "#64748b" : "#94a3b8" }}
              axisLine={false}
              tickLine={false}
              unit="%"
            />
            <Tooltip
              cursor={{ fill: isDark ? "rgba(255,255,255,0.04)" : "#f1f5f9" }}
              contentStyle={{
                background: isDark ? "#0d1117" : "#0f172a",
                border: isDark ? "1px solid #303a48" : "none",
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
                  fill={
                    entry.rate >= 10
                      ? isDark
                        ? "#fb7185"
                        : "#be123c"
                      : entry.rate >= 4
                        ? isDark
                          ? "#60a5fa"
                          : "#1d4ed8"
                        : isDark
                          ? "#475569"
                          : "#64748b"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 border-t border-[var(--fs-divider)] pt-3 text-[12px] text-[var(--fs-muted)]">
        Measuring <span className="font-medium text-[var(--fs-ink)]">fraud rate</span> instead of raw
        count exposes high-risk categories like {highest.name} that look smaller in total volume.
      </p>
    </div>
  );
}
