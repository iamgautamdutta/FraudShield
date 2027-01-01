import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight, ChevronRight } from "lucide-react";

import { CategoryChart } from "@/components/CategoryChart";
import { FraudChart } from "@/components/FraudChart";
import { SimulateTransactionDialog } from "@/components/SimulateTransactionDialog";
import { Button } from "@/components/ui/button";
import { useFraud } from "@/lib/fraud-context";
import { stats } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const STATUS_BADGE = {
  fraudulent: {
    label: "Fraud",
    className: "bg-[var(--fs-danger-soft)] text-[var(--fs-danger-text)]",
  },
  pending: {
    label: "Review",
    className: "bg-[var(--fs-warn-soft)] text-[var(--fs-warn-text)]",
  },
  legitimate: {
    label: "Approved",
    className: "bg-[var(--fs-ok-soft)] text-[var(--fs-ok-text)]",
  },
} as const;

export default function Dashboard() {
  const { items, settings, simulatedCount, openTransaction } = useFraud();

  const flaggedQueue = items
    .filter((tx) => tx.riskScore >= settings.riskThreshold && tx.status !== "legitimate")
    .sort((a, b) => b.riskScore - a.riskScore);

  const liveFraudCount = items.filter((tx) => tx.status === "fraudulent").length;
  const baselineFraud = 3; // TXN-007, TXN-001, TXN-003
  const fraudDelta = liveFraudCount - baselineFraud;
  const dynamicTotalTx = stats.totalTransactions + simulatedCount;
  const dynamicFlagged = stats.fraudDetected + fraudDelta;

  const cardSummary = Object.values(
    items.reduce<Record<string, { last4: string; txCount: number; alerts: number; volume: number }>>(
      (acc, tx) => {
        const entry = acc[tx.cardLast4] ?? { last4: tx.cardLast4, txCount: 0, alerts: 0, volume: 0 };
        entry.txCount += 1;
        if (tx.riskScore >= settings.riskThreshold && tx.status !== "legitimate") entry.alerts += 1;
        entry.volume += tx.amount;
        acc[tx.cardLast4] = entry;
        return acc;
      },
      {},
    ),
  ).sort((a, b) => b.alerts - a.alerts || b.volume - a.volume);

  const approvedCount = items.filter((tx) => tx.status === "legitimate").length;
  const reviewCount = items.filter((tx) => tx.status === "pending").length;
  const totalCount = items.length || 1;
  const categoryBreakdown = Object.entries(
    items.reduce<Record<string, number>>((acc, tx) => {
      acc[tx.category] = (acc[tx.category] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--fs-border)] pb-6">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--fs-muted)]">
            Overview
          </p>
          <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[var(--fs-ink)] sm:text-[2.6rem]">
            Risk dashboard
          </h1>
          <p className="mt-2 text-[14px] text-[var(--fs-body)]">
            Simulated snapshot of {stats.totalTransactions.toLocaleString()} card transactions and
            current model performance.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button asChild variant="outline" size="sm" className="fs-btn-outline h-9 rounded-md px-4 text-[13px] font-medium">
            <Link to="/settings">Alert rules ({settings.riskThreshold}+)</Link>
          </Button>
          <SimulateTransactionDialog />
        </div>
      </div>

      {/* Quiet alert strip */}
      {settings.enableBannerAlerts && flaggedQueue.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--fs-danger-border)] bg-[var(--fs-danger-banner)] px-4 py-3">
          <div className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--fs-danger-text)]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              {flaggedQueue.length} sample transaction{flaggedQueue.length > 1 ? "s" : ""} exceed
              your {settings.riskThreshold}+ alert threshold.
            </span>
          </div>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--fs-danger-text)] hover:underline"
          >
            Review queue <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : null}

      {/* Calm 4-metric KPI strip */}
      <div className="ledger-card grid grid-cols-2 divide-y divide-[var(--fs-border)] overflow-hidden rounded-lg sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        {[
          {
            label: "Total transactions",
            value: dynamicTotalTx.toLocaleString(),
            hint:
              simulatedCount > 0
                ? `+${simulatedCount} simulated added locally`
                : `${stats.activeCards.toLocaleString()} active cards`,
          },
          {
            label: "Flagged in window",
            value: dynamicFlagged.toString(),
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
            <p className="text-[12px] font-medium text-[var(--fs-muted)]">{metric.label}</p>
            <p className="mt-2 font-mono text-[26px] font-semibold leading-none tracking-tight text-[var(--fs-ink)] tabular-nums">
              {metric.value}
            </p>
            <p className="mt-1.5 text-[11px] text-[var(--fs-muted)]">{metric.hint}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FraudChart />
        <CategoryChart />
      </div>

      {/* Queue Resolution Progress Strip + Category Filter Chips */}
      <section className="ledger-card rounded-lg p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold text-[var(--fs-ink)]">
              Queue resolution status
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--fs-muted)]">
              Synced live with every single or bulk decision in this browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 font-mono text-[11px] tabular-nums">
            <span className="text-[var(--fs-ok-text)]">{approvedCount} approved</span>
            <span className="text-[var(--fs-warn-text)]">{reviewCount} review</span>
            <span className="text-[var(--fs-danger-text)]">{liveFraudCount} flagged</span>
          </div>
        </div>
        <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-sm bg-[var(--fs-border)]">
          <div
            className="h-full bg-[var(--fs-ok)] transition-all duration-300"
            style={{ width: `${(approvedCount / totalCount) * 100}%` }}
          />
          <div
            className="h-full bg-[var(--fs-warn)] transition-all duration-300"
            style={{ width: `${(reviewCount / totalCount) * 100}%` }}
          />
          <div
            className="h-full bg-[var(--fs-danger)] transition-all duration-300"
            style={{ width: `${(liveFraudCount / totalCount) * 100}%` }}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10.5px] uppercase tracking-wider text-[var(--fs-muted)]">
            Jump by category:
          </span>
          {categoryBreakdown.map(([cat, count]) => (
            <Link
              key={cat}
              to={`/transactions?q=${encodeURIComponent(cat)}`}
              className="rounded border border-[var(--fs-border)] bg-[var(--fs-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--fs-body)] transition-colors hover:border-[var(--fs-cobalt)] hover:text-[var(--fs-ink)]"
            >
              {cat} ({count})
            </Link>
          ))}
        </div>
      </section>

      {/* Card Exposure Summary */}
      <section className="ledger-card rounded-lg p-5 sm:p-6">
        <div>
          <h2 className="text-[14px] font-semibold text-[var(--fs-ink)]">
            Card risk concentration
          </h2>
          <p className="mt-0.5 text-[12px] text-[var(--fs-muted)]">
            Click any card to filter the transaction ledger to its activity.
          </p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cardSummary.map((card) => (
            <Link
              key={card.last4}
              to={`/transactions?q=${card.last4}`}
              className="group rounded-md border border-[var(--fs-border)] bg-[var(--fs-subtle)] p-3.5 transition-colors hover:border-[var(--fs-cobalt)]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[13px] font-semibold text-[var(--fs-ink)]">
                  •••• {card.last4}
                </span>
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                    card.alerts > 0
                      ? "bg-[var(--fs-danger-soft)] text-[var(--fs-danger-text)]"
                      : "bg-[var(--fs-ok-soft)] text-[var(--fs-ok-text)]",
                  )}
                >
                  {card.alerts > 0 ? `${card.alerts} alert${card.alerts > 1 ? "s" : ""}` : "Clean"}
                </span>
              </div>
              <p className="mt-2 font-mono text-[12px] text-[var(--fs-body)] tabular-nums">
                ${card.volume.toLocaleString("en-US", { minimumFractionDigits: 2 })} ·{" "}
                {card.txCount} txns
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Compact Priority Queue */}
      <section className="ledger-card overflow-hidden rounded-lg">
        <div className="flex items-center justify-between border-b border-[var(--fs-border)] px-5 py-4">
          <div>
            <h2 className="text-[14px] font-semibold text-[var(--fs-ink)]">Priority review queue</h2>
            <p className="mt-0.5 text-[12px] text-[var(--fs-muted)]">
              Highest-risk transactions at or above {settings.riskThreshold}/100. Click any row to
              inspect the risk breakdown.
            </p>
          </div>
          <Link
            to="/transactions"
            className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-[var(--fs-cobalt)] hover:underline"
          >
            All transactions <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {flaggedQueue.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-[var(--fs-muted)]">
            No unreviewed transactions cross your current {settings.riskThreshold}+ alert threshold.
          </div>
        ) : (
          <div className="divide-y divide-[var(--fs-divider)]">
            {flaggedQueue.slice(0, 5).map((tx) => {
              const badge = STATUS_BADGE[tx.status];
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => openTransaction(tx)}
                  className="group flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[var(--fs-subtle)]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-[var(--fs-muted)]">{tx.id}</span>
                      <span className="truncate text-[13.5px] font-semibold text-[var(--fs-ink)]">
                        {tx.merchant}
                      </span>
                      <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", badge.className)}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[12px] text-[var(--fs-muted)]">
                      {tx.category} · {tx.location} · Card •••• {tx.cardLast4}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="hidden font-mono text-[13px] font-semibold text-[var(--fs-ink)] tabular-nums sm:inline">
                      ${tx.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                    <span className="w-14 text-right font-mono text-[12.5px] font-semibold text-[var(--fs-danger)] tabular-nums">
                      {tx.riskScore}/100
                    </span>
                    <ChevronRight className="h-4 w-4 text-[var(--fs-faint)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--fs-ink)]" />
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
