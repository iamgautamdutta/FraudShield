import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight, ChevronRight } from "lucide-react";

import { CategoryChart } from "@/components/CategoryChart";
import { FraudChart } from "@/components/FraudChart";
import { Button } from "@/components/ui/button";
import { useFraud } from "@/lib/fraud-context";
import { stats } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const STATUS_BADGE = {
  fraudulent: { label: "Fraud", className: "bg-[#ffe4e6] text-[#9f1239]" },
  pending: { label: "Review", className: "bg-[#fef3c7] text-[#92400e]" },
  legitimate: { label: "Approved", className: "bg-[#d1fae5] text-[#065f46]" },
} as const;

export default function Dashboard() {
  const { items, settings, openTransaction } = useFraud();

  const flaggedQueue = items
    .filter((tx) => tx.riskScore >= settings.riskThreshold && tx.status !== "legitimate")
    .sort((a, b) => b.riskScore - a.riskScore);

  const liveFraudCount = items.filter((tx) => tx.status === "fraudulent").length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e2e6ec] pb-6">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#64748b]">
            Overview
          </p>
          <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[#0f172a] sm:text-[2.6rem]">
            Risk dashboard
          </h1>
          <p className="mt-2 text-[14px] text-[#475569]">
            Simulated snapshot of {stats.totalTransactions.toLocaleString()} card transactions and
            current model performance.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 rounded-md border-[#cbd5e1] bg-white px-4 text-[13px] font-medium text-[#0f172a] hover:bg-[#eef2f6]"
          >
            <Link to="/settings">Alert rules ({settings.riskThreshold}+)</Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="h-9 rounded-md border-0 bg-[#0f172a] px-4 text-[13px] font-medium text-white hover:bg-[#1e293b]"
          >
            <Link to="/transactions">View all transactions</Link>
          </Button>
        </div>
      </div>

      {/* Quiet, actionable alert strip (no popup toast flood!) */}
      {settings.enableBannerAlerts && flaggedQueue.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#fecdd3] bg-[#fff1f2] px-4 py-3">
          <div className="flex items-center gap-2.5 text-[13px] font-medium text-[#9f1239]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              {flaggedQueue.length} sample transaction{flaggedQueue.length > 1 ? "s" : ""} exceed
              your {settings.riskThreshold}+ alert threshold.
            </span>
          </div>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#9f1239] hover:underline"
          >
            Review queue <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : null}

      {/* Calm 4-metric KPI strip */}
      <div className="grid grid-cols-2 divide-y divide-[#e2e6ec] rounded-lg border border-[#e2e6ec] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        {[
          {
            label: "Total transactions",
            value: stats.totalTransactions.toLocaleString(),
            hint: `${stats.activeCards.toLocaleString()} active cards`,
          },
          {
            label: "Flagged in window",
            value: stats.fraudDetected.toString(),
            hint: `${liveFraudCount} confirmed in ledger`,
          },
          {
            label: "Model precision",
            value: `${stats.modelPrecision}%`,
            hint: `${stats.falsePositives} false positives (0.12%)`,
          },
          {
            label: "Estimated loss saved",
            value: `$${(stats.amountSaved / 1_000_000).toFixed(1)}M`,
            hint: "Based on blocked alerts",
          },
        ].map((metric) => (
          <div key={metric.label} className="p-5">
            <p className="text-[12px] font-medium text-[#64748b]">{metric.label}</p>
            <p className="mt-2 font-mono text-[26px] font-semibold leading-none tracking-tight text-[#0f172a] tabular-nums">
              {metric.value}
            </p>
            <p className="mt-1.5 text-[11px] text-[#64748b]">{metric.hint}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FraudChart />
        <CategoryChart />
      </div>

      {/* Compact Priority Queue */}
      <section className="ledger-card overflow-hidden rounded-lg">
        <div className="flex items-center justify-between border-b border-[#e2e6ec] px-5 py-4">
          <div>
            <h2 className="text-[14px] font-semibold text-[#0f172a]">Priority review queue</h2>
            <p className="mt-0.5 text-[12px] text-[#64748b]">
              Highest-risk transactions at or above {settings.riskThreshold}/100. Click any row to
              inspect the risk breakdown.
            </p>
          </div>
          <Link
            to="/transactions"
            className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-[#1d4ed8] hover:underline"
          >
            All transactions <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {flaggedQueue.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-[#64748b]">
            No unreviewed transactions cross your current {settings.riskThreshold}+ alert threshold.
          </div>
        ) : (
          <div className="divide-y divide-[#eef1f5]">
            {flaggedQueue.slice(0, 5).map((tx) => {
              const badge = STATUS_BADGE[tx.status];
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => openTransaction(tx)}
                  className="group flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[#f8fafc]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-[#64748b]">{tx.id}</span>
                      <span className="truncate text-[13.5px] font-semibold text-[#0f172a]">
                        {tx.merchant}
                      </span>
                      <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", badge.className)}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[12px] text-[#64748b]">
                      {tx.category} · {tx.location} · Card •••• {tx.cardLast4}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="hidden font-mono text-[13px] font-semibold text-[#0f172a] tabular-nums sm:inline">
                      ${tx.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                    <span className="w-14 text-right font-mono text-[12.5px] font-semibold text-[#be123c] tabular-nums">
                      {tx.riskScore}/100
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#94a3b8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0f172a]" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
