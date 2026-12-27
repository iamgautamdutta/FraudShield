import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Download, Flag, RotateCcw, Search, ShieldAlert } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { SimulateTransactionDialog } from "@/components/SimulateTransactionDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFraud } from "@/lib/fraud-context";
import { formatTransactionsCsv } from "@/lib/ledger-utils";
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
  const { items, selectedTx, openTransaction, setBulkTransactionStatus, resetTransactions } = useFraud();
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState<"all" | TransactionStatus>("all");
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sortBy, setSortBy] = useState<"risk" | "amount">("risk");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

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

  useEffect(() => {
    setActiveIndex((prev) => (prev >= filtered.length ? filtered.length - 1 : prev));
  }, [filtered.length]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
        return;
      }
      if (selectedTx) return;
      if (event.key === "j") {
        event.preventDefault();
        setActiveIndex((prev) => Math.min(filtered.length - 1, prev + 1));
      } else if (event.key === "k") {
        event.preventDefault();
        setActiveIndex((prev) => Math.max(0, prev <= 0 ? 0 : prev - 1));
      } else if (event.key === "Enter" && activeIndex >= 0 && filtered[activeIndex]) {
        event.preventDefault();
        openTransaction(filtered[activeIndex]);
      } else if (event.key === "Escape" && selectedIds.length > 0) {
        setSelectedIds([]);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, filtered, openTransaction, selectedIds.length, selectedTx]);

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((tx) => selectedIds.includes(tx.id));

  function toggleAllVisible() {
    if (allVisibleSelected) {
      const visible = new Set(filtered.map((tx) => tx.id));
      setSelectedIds((prev) => prev.filter((id) => !visible.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...filtered.map((tx) => tx.id)]);
      setSelectedIds(Array.from(merged));
    }
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function runBulk(status: TransactionStatus, label: string) {
    if (selectedIds.length === 0) return;
    setBulkTransactionStatus(selectedIds, status);
    toast.success(`Marked ${selectedIds.length} transaction(s) as ${label}.`);
    setSelectedIds([]);
  }

  function exportCsv() {
    const csv = formatTransactionsCsv(filtered);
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
            Inspect flagged charges, select rows for bulk review, or press{" "}
            <kbd className="rounded border border-[var(--fs-border-strong)] px-1 font-mono text-[11px]">j</kbd>/
            <kbd className="rounded border border-[var(--fs-border-strong)] px-1 font-mono text-[11px]">k</kbd>{" "}
            and{" "}
            <kbd className="rounded border border-[var(--fs-border-strong)] px-1 font-mono text-[11px]">Enter</kbd>.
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
              setSelectedIds([]);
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

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--fs-cobalt)]/30 bg-[var(--fs-cobalt-soft)] px-4 py-2.5 text-[12.5px]">
          <span className="font-medium text-[var(--fs-ink)]">
            <span className="font-mono font-semibold">{selectedIds.length}</span> selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => runBulk("legitimate", "Approved")}
              className="fs-btn-outline h-8 gap-1 rounded px-2.5 text-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approve
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => runBulk("pending", "Review")}
              className="fs-btn-outline h-8 gap-1 rounded px-2.5 text-xs"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Review
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => runBulk("fraudulent", "Fraud")}
              className="fs-btn-outline h-8 gap-1 rounded px-2.5 text-xs"
            >
              <Flag className="h-3.5 w-3.5" />
              Flag Fraud
            </Button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-1.5 text-xs text-[var(--fs-muted)] hover:text-[var(--fs-ink)]"
            >
              Clear
            </button>
          </div>
        </div>
      ) : null}

      {/* Table */}
      <div className="ledger-card overflow-hidden rounded-lg">
        <div className="max-h-[560px] overflow-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="sticky top-0 z-10 border-b border-[var(--fs-border)] bg-[var(--fs-subtle)] font-mono text-[10.5px] uppercase tracking-wider text-[var(--fs-muted)]">
              <tr>
                <th className="w-10 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleAllVisible}
                    aria-label="Select all visible transactions"
                    className="h-3.5 w-3.5 accent-[var(--fs-cobalt)]"
                  />
                </th>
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
                  <td colSpan={7} className="px-4 py-10 text-center text-[13px] text-[var(--fs-muted)]">
                    No transactions match your current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((tx, idx) => {
                  const status = STATUS_BADGE[tx.status];
                  const isSelected = selectedIds.includes(tx.id);
                  const isActive = idx === activeIndex;
                  const barColor =
                    tx.riskScore >= 70
                      ? "bg-[var(--fs-danger)]"
                      : tx.riskScore >= 40
                        ? "bg-[var(--fs-warn)]"
                        : "bg-[var(--fs-ok)]";
                  return (
                    <tr
                      key={tx.id}
                      onClick={() => {
                        setActiveIndex(idx);
                        openTransaction(tx);
                      }}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-[var(--fs-subtle)]",
                        isActive && "bg-[var(--fs-subtle)] ring-1 ring-inset ring-[var(--fs-cobalt)]/50",
                        isSelected && "bg-[var(--fs-cobalt-soft)]/50",
                      )}
                    >
                      <td
                        className="px-3 py-3.5"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleOne(tx.id)}
                          aria-label={`Select ${tx.id}`}
                          className="h-3.5 w-3.5 accent-[var(--fs-cobalt)]"
                        />
                      </td>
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
