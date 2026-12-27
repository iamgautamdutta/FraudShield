import { Link } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useFraud } from "@/lib/fraud-context";
import { useTheme } from "@/lib/theme-context";

export default function Settings() {
  const { items, settings, updateSettings, resetSettings, resetTransactions } = useFraud();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const wouldFlag = items.filter((tx) => tx.riskScore >= settings.riskThreshold);

  const chartData = [...items]
    .sort((a, b) => a.riskScore - b.riskScore)
    .map((tx) => ({
      id: tx.id.replace("TXN-", "#"),
      merchant: tx.merchant,
      score: tx.riskScore,
      flagged: tx.riskScore >= settings.riskThreshold,
    }));

  return (
    <div className="max-w-3xl space-y-7">
      <div className="border-b border-[var(--fs-border)] pb-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--fs-muted)]">
          Configuration
        </p>
        <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[var(--fs-ink)] sm:text-[2.6rem]">
          Alert rules
        </h1>
        <p className="mt-2 text-[14px] text-[var(--fs-body)]">
          Tune risk sensitivity and watch which transactions cross the alert line in real time.
        </p>
      </div>

      <div className="ledger-card divide-y divide-[var(--fs-divider)] rounded-lg">
        {/* Risk Threshold + Live Distribution Chart */}
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[14px] font-semibold text-[var(--fs-ink)]">Risk score threshold</h2>
              <p className="mt-1 text-[12.5px] text-[var(--fs-muted)]">
                Transactions scoring at or above this value trigger review alerts.
              </p>
            </div>
            <span className="rounded bg-[var(--fs-cobalt-soft)] px-2.5 py-1 font-mono text-[14px] font-semibold text-[var(--fs-cobalt)] tabular-nums">
              {settings.riskThreshold}+
            </span>
          </div>

          <div className="mt-6">
            <Slider
              value={[settings.riskThreshold]}
              onValueChange={([val]) => updateSettings({ riskThreshold: val })}
              min={10}
              max={95}
              step={5}
            />
            <div className="mt-2 flex justify-between font-mono text-[10.5px] text-[var(--fs-faint)]">
              <span>10 (Strict)</span>
              <span>50 (Balanced)</span>
              <span>95 (Quiet)</span>
            </div>
          </div>

          {/* Live Threshold Chart */}
          <div className="mt-6 h-[190px] w-full rounded-md border border-[var(--fs-border)] bg-[var(--fs-subtle)] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -26, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? "#262f3b" : "#e8ecf2"}
                />
                <XAxis
                  dataKey="id"
                  tick={{ fontSize: 10, fill: isDark ? "#8494a7" : "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fill: isDark ? "#64748b" : "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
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
                  formatter={(value: number) => [`${value}/100`, "Risk score"]}
                />
                <ReferenceLine
                  y={settings.riskThreshold}
                  stroke={isDark ? "#60a5fa" : "#1d4ed8"}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
                <Bar dataKey="score" radius={[3, 3, 0, 0]} maxBarSize={32}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={
                        entry.flagged
                          ? isDark
                            ? "#fb7185"
                            : "#be123c"
                          : isDark
                            ? "#34d399"
                            : "#059669"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--fs-border)] bg-[var(--fs-subtle)] px-4 py-3 text-[12.5px]">
            <span className="text-[var(--fs-body)]">
              Flagging{" "}
              <strong className="font-mono text-[var(--fs-danger)]">{wouldFlag.length}</strong> of{" "}
              {items.length} sample transactions (green = approved, crimson = flagged).
            </span>
            <Link to="/transactions" className="font-medium text-[var(--fs-cobalt)] hover:underline">
              Inspect queue →
            </Link>
          </div>
        </div>

        {/* Toggle Rows */}
        <div className="flex items-center justify-between gap-4 p-6">
          <div>
            <h3 className="text-[13.5px] font-semibold text-[var(--fs-ink)]">
              Show alert summary strip
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--fs-muted)]">
              Displays a single calm notice bar on Overview when cases exceed the threshold.
            </p>
          </div>
          <Switch
            checked={settings.enableBannerAlerts}
            onCheckedChange={(checked) => updateSettings({ enableBannerAlerts: checked })}
          />
        </div>

        <div className="flex items-center justify-between gap-4 p-6">
          <div>
            <h3 className="text-[13.5px] font-semibold text-[var(--fs-ink)]">
              Auto-prioritize repeat cards
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--fs-muted)]">
              Groups velocity alerts on the same card number at the top of the review list.
            </p>
          </div>
          <Switch
            checked={settings.enableAutoReview}
            onCheckedChange={(checked) => updateSettings({ enableAutoReview: checked })}
          />
        </div>

        <div className="flex flex-wrap gap-2 p-6">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetSettings();
              toast.success("Alert rules reset to defaults.");
            }}
            className="fs-btn-outline h-9 gap-1.5 rounded-md px-4 text-xs font-medium"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to defaults
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetTransactions();
              toast.success("Demo ledger reset to original sample transactions.");
            }}
            className="fs-btn-outline h-9 gap-1.5 rounded-md px-4 text-xs font-medium"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset demo ledger
          </Button>
        </div>
      </div>
    </div>
  );
}
