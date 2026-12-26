import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ListFilter,
  MessageSquareText,
  SlidersHorizontal,
} from "lucide-react";

import { useFraud } from "@/lib/fraud-context";
import { cn } from "@/lib/utils";
import { TransactionDetailModal } from "@/components/TransactionDetailModal";

export function FraudBrand({ to = "/", subtitle }: { to?: string; subtitle?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label="FraudShield home">
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0f172a] text-white">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M12 3l7 3v5.5c0 4.4-3 8.2-7 9.5-4-1.3-7-5.1-7-9.5V6l7-3z" strokeLinejoin="round" />
          <path d="M9.2 12.2l1.9 1.9 3.8-4" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-tight text-[#0f172a]">
          FraudShield
        </span>
        {subtitle ? (
          <span className="mt-1 text-[10px] font-medium text-[#64748b]">{subtitle}</span>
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
  const alertCount = items.filter((tx) => tx.riskScore >= settings.riskThreshold && tx.status !== "legitimate").length;

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-[#0f172a] lg:flex">
      {/* Desktop Left Rail */}
      <aside className="sticky top-0 hidden h-screen w-[236px] shrink-0 flex-col border-r border-[#e2e6ec] bg-[#eef0f4] px-3.5 py-5 lg:flex">
        <div className="px-2">
          <FraudBrand to="/" subtitle="Risk review console" />
        </div>

        <nav className="mt-8 flex flex-1 flex-col gap-0.5" aria-label="Dashboard">
          {NAV.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-white text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-[#dde2e9]"
                    : "text-[#475569] hover:bg-[#e5e8ee] hover:text-[#0f172a]",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon
                    className={cn("h-4 w-4 shrink-0", active ? "text-[#1d4ed8]" : "text-[#64748b]")}
                  />
                  {item.label}
                </span>
                {item.to === "/transactions" && alertCount > 0 ? (
                  <span className="rounded bg-[#ffe4e6] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#be123c] tabular-nums">
                    {alertCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#d8dde6] pt-4 text-[11px] leading-relaxed text-[#64748b]">
          <p className="font-medium text-[#0f172a]">Simulated dataset</p>
          <p className="mt-0.5">
            Alert threshold is set to{" "}
            <span className="font-mono font-semibold text-[#0f172a]">{settings.riskThreshold}+</span>.
            All actions run locally.
          </p>
        </div>
      </aside>

      {/* Content */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 border-b border-[#e2e6ec] bg-[#f6f7f9]/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between">
            <FraudBrand to="/" />
            <span className="font-mono text-[11px] text-[#64748b]">
              Threshold {settings.riskThreshold}+
            </span>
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
                      ? "bg-white text-[#0f172a] ring-1 ring-[#dde2e9]"
                      : "text-[#475569] hover:text-[#0f172a]",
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
    </div>
  );
}
