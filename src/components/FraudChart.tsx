import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { hourlyData } from "@/lib/mockData";

export function FraudChart() {
  const peak = [...hourlyData].sort((a, b) => b.fraud - a.fraud)[0];

  return (
    <div className="ledger-card rounded-lg p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[#0f172a]">Hourly fraud volume</h3>
          <p className="mt-0.5 text-[12px] text-[#64748b]">
            Flagged attempts over the last 24 hours
          </p>
        </div>
        <span className="rounded bg-[#ffe4e6] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#9f1239]">
          Peak {peak.hour} ({peak.fraud})
        </span>
      </div>

      <div className="mt-5 h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={hourlyData} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="fraudFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#be123c" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#be123c" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
            <XAxis
              dataKey="hour"
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                background: "#0f172a",
                border: "none",
                borderRadius: "6px",
                fontSize: "12px",
                color: "#f8fafc",
              }}
              formatter={(value: number, name: string) => [
                value,
                name === "fraud" ? "Flagged attempts" : "Legitimate",
              ]}
            />
            <Area
              type="monotone"
              dataKey="fraud"
              stroke="#be123c"
              strokeWidth={2}
              fill="url(#fraudFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 border-t border-[#eef1f5] pt-3 text-[12px] text-[#64748b]">
        Activity rises steadily from 08:00 and peaks around{" "}
        <span className="font-medium text-[#0f172a]">{peak.hour}</span>, coinciding with peak
        retail checkout hours.
      </p>
    </div>
  );
}
