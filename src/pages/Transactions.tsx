import { useMemo, useState } from "react";
import { Download, RotateCcw, Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { SimulateTransactionDialog } from "@/components/SimulateTransactionDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFraud } from "@/lib/fraud-context";
import type { TransactionStatus } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const STATUS_TABS: { value: "all" | TransactionStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "fraudulent", label: "Flagged" },
  { value: "pending", label: "Review" },
  { value: "legitimate", label: "Approved" },
];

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

export default function Transactions() {
  const { items, openTransaction, resetTransactions } = useFraud();
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState<"all" | TransactionStatus>("all");
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sortBy, setSortBy] = useState<"risk" | "amount">("risk");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((tx) => (filter === "all" ? true : tx.status === filter))
      .filter((tx) =>
        q
          ? tx.id.toLowerCase().includes(q) ||
            tx.merchant.toLowerCase().includes(q) ||
            tx.location.toLowerCase().includes(q) ||
            tx.category.toLowerCase().includes(q) ||
            tx.cardLast4.includes(q)
          : true,
      )
      .sort((a, b) => (sortBy === "risk" ? b.riskScore - a.riskScore : b.amount - a.amount));
  }, [items, filter, query, sortBy]);

  function exportCsv() {
    const header = ["ID", "Timestamp", "Merchant", "Category", "Location", "Card", "Amount", "RiskScore", "Status"];
    const rows = filtered.map((tx) => [
      tx.id,
      tx.timestamp,
      `"${tx.merchant.replace(/"/g, '""')}"`,
      tx.category,
      `"${tx.location.replace(/"/g, '""')}"`,
      `****${tx.cardLast4}`,
      tx.amount.toFixed(2),
      tx.riskScore,
      tx.status,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fraudshield-transactions.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} rows to CSV.`);
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--fs-border)] pb-6">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--fs-muted)]">
            Ledger
          </p>
          <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[var(--fs-ink)] sm:text-[2.6rem]">
            Transactions
          </h1>
          <p className="mt-2 text-[14px] text-[var(--fs-body)]">
            Inspect flagged charges, simulate a custom transaction, or export the filtered queue.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportCsv}
            className="fs-btn-outline h-9 gap-1.5 rounded-md px-3.5 text-[12.5px] font-medium"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetTransactions();
              toast.success("Sample decisions reset.");
            }}
            className="fs-btn-outline h-9 gap-1.5 rounded-md px-3.5 text-[12.5px] font-medium"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
          <SimulateTransactionDialog />
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-fit rounded-md border border-[var(--fs-border)] bg-[var(--fs-rail)] p-0.5 text-[12px] font-medium">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={cn(
                "rounded px-3 py-1.5 transition-colors",
                filter === tab.value
                  ? "bg-[var(--fs-sheet)] text-[var(--fs-ink)] shadow-sm"
                  : "text-[var(--fs-body)] hover:text-[var(--fs-ink)]",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fs-faint)]" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search merchant, ID, card…"
              aria-label="Search transactions"
              className="h-9 rounded-md border-[var(--fs-border-strong)] bg-[var(--fs-sheet)] pl-8 text-[13px] text-[var(--fs-ink)] placeholder:text-[var(--fs-faint)]"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSortBy((prev) => (prev === "risk" ? "amount" : "risk"))}
            className="fs-btn-outline h-9 shrink-0 rounded-md px-3 text-[12px] font-medium"
          >
            Sort: {sortBy === "risk" ? "Risk" : "Amount"}
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="ledger-card overflow-hidden rounded-lg">
        <div className="max-h-[560px] overflow-auto">
          <table className="w-full min-w-[680px] text-left text-[13px]">
            <thead className="sticky top-0 z-10 border-b border-[var(--fs-border)] bg-[var(--fs-subtle)] font-mono text-[10.5px] uppercase tracking-wider text-[var(--fs-muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Merchant</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Risk score</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--fs-divider)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[13px] text-[var(--fs-muted)]">
                    No transactions match your current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => {
                  const status = STATUS_BADGE[tx.status];
                  const barColor =
                    tx.riskScore >= 70
                      ? "bg-[var(--fs-danger)]"
                      : tx.riskScore >= 40
                        ? "bg-[var(--fs-warn)]"
                        : "bg-[var(--fs-ok)]";
                  return (
                    <tr
                      key={tx.id}
                      onClick={() => openTransaction(tx)}
                      className="cursor-pointer transition-colors hover:bg-[var(--fs-subtle)]"
                    >
                      <td className="px-4 py-3.5 font-mono text-[12px] text-[var(--fs-muted)]">
                        {tx.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[var(--fs-ink)]">{tx.merchant}</p>
                        <p className="text-[11.5px] text-[var(--fs-muted)]">
                          {tx.category} · •••• {tx.cardLast4}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-[12.5px] text-[var(--fs-body)]">{tx.location}</td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-[var(--fs-ink)] tabular-nums">
                        ${tx.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-1.5 w-16 overflow-hidden rounded-sm bg-[var(--fs-border)]">
                            <div className={cn("h-full", barColor)} style={{ width: `${tx.riskScore}%` }} />
                          </div>
                          <span className="font-mono text-[12px] font-medium text-[var(--fs-ink-soft)] tabular-nums">
                            {tx.riskScore}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={cn("rounded px-2 py-0.5 text-[11px] font-semibold", status.className)}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
