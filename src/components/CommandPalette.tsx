import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CreditCard,
  LayoutDashboard,
  ListFilter,
  MessageSquareText,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
} from "lucide-react";

import { useFraud } from "@/lib/fraud-context";
import { useTheme } from "@/lib/theme-context";

interface CmdItem {
  id: string;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const { items, openTransaction } = useFraud();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const baseCommands = useMemo<CmdItem[]>(
    () => [
      { id: "dash", label: "Overview Dashboard", hint: "KPIs, charts, priority queue", icon: LayoutDashboard, run: () => navigate("/dashboard") },
      { id: "txns", label: "Transactions Ledger", hint: "Bulk triage & CSV export", icon: ListFilter, run: () => navigate("/transactions") },
      { id: "analyst", label: "Analyst & Guide", hint: "Dataset Q&A and metrics glossary", icon: MessageSquareText, run: () => navigate("/analyst") },
      { id: "settings", label: "Alert Rules", hint: "Risk threshold slider", icon: SlidersHorizontal, run: () => navigate("/settings") },
      {
        id: "theme",
        label: theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
        hint: "Appearance",
        icon: theme === "dark" ? Sun : Moon,
        run: () => toggleTheme(),
      },
    ],
    [navigate, theme, toggleTheme],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return baseCommands;
    const navHits = baseCommands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q),
    );
    const txHits: CmdItem[] = items
      .filter(
        (tx) =>
          tx.id.toLowerCase().includes(q) ||
          tx.merchant.toLowerCase().includes(q) ||
          tx.cardLast4.includes(q),
      )
      .slice(0, 6)
      .map((tx) => ({
        id: `tx-${tx.id}`,
        label: `${tx.id} · ${tx.merchant}`,
        hint: `$${tx.amount.toFixed(2)} · Risk ${tx.riskScore}/100 · •••• ${tx.cardLast4}`,
        icon: CreditCard,
        run: () => {
          navigate("/transactions");
          window.setTimeout(() => openTransaction(tx), 40);
        },
      }));
    return [...navHits, ...txHits];
  }, [baseCommands, items, navigate, openTransaction, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  if (!open) return null;

  function trigger(item: CmdItem) {
    onOpenChange(false);
    item.run();
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[14vh] backdrop-blur-[2px]"
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
    >
      <div
        className="ledger-sheet w-full max-w-md overflow-hidden rounded-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--fs-border)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--fs-muted)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") onOpenChange(false);
              else if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((prev) => (results.length ? (prev + 1) % results.length : 0));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
              } else if (event.key === "Enter" && results[active]) {
                event.preventDefault();
                trigger(results[active]);
              }
            }}
            placeholder="Jump to page or search TXN-007, merchant…"
            className="w-full bg-transparent text-[13.5px] text-[var(--fs-ink)] placeholder:text-[var(--fs-faint)] focus:outline-none"
          />
          <kbd className="rounded border border-[var(--fs-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fs-muted)]">
            Esc
          </kbd>
        </div>
        <div className="max-h-72 overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <p className="px-3 py-6 text-center text-[12.5px] text-[var(--fs-muted)]">
              No matching pages or transactions.
            </p>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActive(idx)}
                onClick={() => trigger(item)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  idx === active ? "bg-[var(--fs-subtle)] text-[var(--fs-ink)]" : "text-[var(--fs-body)]"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0 text-[var(--fs-cobalt)]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-[var(--fs-ink)]">{item.label}</p>
                  <p className="truncate font-mono text-[11px] text-[var(--fs-muted)]">{item.hint}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
