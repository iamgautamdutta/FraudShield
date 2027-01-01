import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ListFilter,
  MessageSquareText,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import { CommandPalette } from "@/components/CommandPalette";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TransactionDetailModal } from "@/components/TransactionDetailModal";
import { useFraud } from "@/lib/fraud-context";
import { cn } from "@/lib/utils";

export function FraudBrand({ to = "/", subtitle }: { to?: string; subtitle?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label="FraudShield home">
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--fs-brand-bg)] text-[var(--fs-brand-fg)]">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M12 3l7 3v5.5c0 4.4-3 8.2-7 9.5-4-1.3-7-5.1-7-9.5V6l7-3z" strokeLinejoin="round" />
          <path d="M9.2 12.2l1.9 1.9 3.8-4" stroke="#3b82f6" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-tight text-[var(--fs-ink)]">
          FraudShield
        </span>
        {subtitle ? (
          <span className="mt-1 text-[10px] font-medium text-[var(--fs-muted)]">{subtitle}</span>
        ) : null}
      </span>
    </Link>
  );
}

const NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: ListFilter },
  { to: "/analyst", label: "Analyst & Guide", icon: MessageSquareText },
  { to: "/settings", label: "Alert Rules", icon: SlidersHorizontal },
] as const;

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { items, settings, selectedTx, closeTransaction } = useFraud();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const alertCount = items.filter(
    (tx) => tx.riskScore >= settings.riskThreshold && tx.status !== "legitimate",
  ).length;

  return (
    <div className="min-h-screen bg-[var(--fs-canvas)] text-[var(--fs-ink)] lg:flex">
      {/* Desktop Left Rail */}
      <aside className="no-print sticky top-0 hidden h-screen w-[236px] shrink-0 flex-col border-r border-[var(--fs-border)] bg-[var(--fs-rail)] px-3.5 py-5 lg:flex">
        <div className="px-2">
          <FraudBrand to="/" subtitle="Risk review console" />
        </div>

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="mt-6 flex h-8 w-full items-center justify-between rounded-md border border-[var(--fs-border)] bg-[var(--fs-sheet)] px-2.5 text-[12px] text-[var(--fs-muted)] transition-colors hover:border-[var(--fs-cobalt)] hover:text-[var(--fs-ink)]"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Quick jump…
          </span>
          <kbd className="rounded border border-[var(--fs-border)] px-1 font-mono text-[10px]">⌘K</kbd>
        </button>

        <nav className="mt-4 flex flex-1 flex-col gap-0.5" aria-label="Dashboard">
          {NAV.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-[var(--fs-sheet)] text-[var(--fs-ink)] shadow-sm ring-1 ring-[var(--fs-border)]"
                    : "text-[var(--fs-body)] hover:bg-[var(--fs-rail-hover)] hover:text-[var(--fs-ink)]",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-[var(--fs-cobalt)]" : "text-[var(--fs-muted)]",
                    )}
                  />
                  {item.label}
                </span>
                {item.to === "/transactions" && alertCount > 0 ? (
                  <span className="rounded bg-[var(--fs-danger-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--fs-danger-text)] tabular-nums">
                    {alertCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-[var(--fs-border)] pt-4">
          <ThemeToggle showLabel className="w-full justify-start" />
          <div className="text-[11px] leading-relaxed text-[var(--fs-muted)]">
            <p className="font-medium text-[var(--fs-ink)]">Simulated dataset</p>
            <p className="mt-0.5">
              Alert threshold:{" "}
              <span className="font-mono font-semibold text-[var(--fs-ink)]">
                {settings.riskThreshold}+
              </span>
              . All actions stay local.
            </p>
          </div>
        </div>
      </aside>

      {/* Content */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 border-b border-[var(--fs-border)] bg-[var(--fs-canvas)]/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <FraudBrand to="/" />
            <div className="flex items-center gap-2">
              <span className="hidden font-mono text-[11px] text-[var(--fs-muted)] sm:inline">
                Threshold {settings.riskThreshold}+
              </span>
              <ThemeToggle className="h-8 w-8" />
            </div>
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto pb-0.5" aria-label="Dashboard">
            {NAV.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium",
                    active
                      ? "bg-[var(--fs-sheet)] text-[var(--fs-ink)] ring-1 ring-[var(--fs-border)]"
                      : "text-[var(--fs-body)] hover:text-[var(--fs-ink)]",
                  )}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>

      <TransactionDetailModal
        transaction={selectedTx}
        open={Boolean(selectedTx)}
        onOpenChange={(open) => {
          if (!open) closeTransaction();
        }}
      />
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
