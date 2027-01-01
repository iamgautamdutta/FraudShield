import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

import { FraudBrand } from "@/components/AppLayout";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useFraud } from "@/lib/fraud-context";
import { stats, transactions } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const HERO_CASES = ["TXN-007", "TXN-001", "TXN-005"] as const;

const METRIC_GUIDES = [
  {
    code: "01",
    term: "Model precision — 87%",
    meaning:
      "When FraudShield raises an alert, 87 out of 100 flagged charges are genuinely suspicious. Higher precision keeps legitimate customers from being blocked unnecessarily.",
  },
  {
    code: "02",
    term: "False positive rate — 0.12%",
    meaning:
      "Only 18 out of 14,832 monitored transactions were mistakenly flagged in this sample window — minimizing checkout friction and support tickets.",
  },
  {
    code: "03",
    term: "Class imbalance — 2.3% fraud",
    meaning:
      "Real payment streams are overwhelmingly legitimate. FraudShield explains why balancing techniques like under-sampling and class weights matter more than raw accuracy.",
  },
  {
    code: "04",
    term: "Adjustable alert threshold",
    meaning:
      "Teams choose their own risk cutoff (default 70/100). Lowering the threshold catches more edge cases; raising it prioritizes quieter review queues.",
  },
];

const WORKFLOW = [
  {
    step: "Overview",
    title: "Spot volume spikes fast",
    desc: "Compare hourly fraud traffic, see fraud rates by merchant category, and spot compromised cards at a glance.",
    to: "/dashboard",
  },
  {
    step: "Transactions",
    title: "Inspect, decide & simulate",
    desc: "Filter cases, export CSV reports, review exact risk points, or test any custom transaction against the scoring engine.",
    to: "/transactions",
  },
  {
    step: "Alert rules",
    title: "Tune sensitivity visually",
    desc: "Move the risk cutoff slider and watch the live distribution chart show which charges cross into review.",
    to: "/settings",
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { openTransaction } = useFraud();
  const [activeCaseId, setActiveCaseId] = useState<(typeof HERO_CASES)[number]>("TXN-007");

  const activeCase = transactions.find((t) => t.id === activeCaseId) ?? transactions[0];

  function inspectCase(id: string) {
    navigate("/transactions");
    window.setTimeout(() => openTransaction(id), 50);
  }

  const badgeClass =
    activeCase.status === "fraudulent"
      ? "bg-[var(--fs-danger-soft)] text-[var(--fs-danger-text)]"
      : activeCase.status === "pending"
        ? "bg-[var(--fs-warn-soft)] text-[var(--fs-warn-text)]"
        : "bg-[var(--fs-ok-soft)] text-[var(--fs-ok-text)]";

  const badgeLabel =
    activeCase.status === "fraudulent"
      ? "Flagged fraud"
      : activeCase.status === "pending"
        ? "Needs review"
        : "Approved";

  const scoreTone =
    activeCase.riskScore >= 80
      ? { text: "text-[var(--fs-danger)]", bar: "bg-[var(--fs-danger)]" }
      : activeCase.riskScore >= 60
        ? { text: "text-[var(--fs-warn)]", bar: "bg-[var(--fs-warn)]" }
        : { text: "text-[var(--fs-ok)]", bar: "bg-[var(--fs-ok)]" };

  return (
    <div className="min-h-screen bg-[var(--fs-canvas)] text-[var(--fs-ink)]">
      {/* Sticky Minimal Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--fs-border)] bg-[var(--fs-canvas)]/92 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <FraudBrand to="/" />

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-[13px] font-medium text-[var(--fs-body)] md:flex"
          >
            <a href="#methodology" className="transition-colors hover:text-[var(--fs-ink)]">
              Methodology
            </a>
            <a href="#workspace" className="transition-colors hover:text-[var(--fs-ink)]">
              Workspace
            </a>
            <Link to="/analyst" className="transition-colors hover:text-[var(--fs-ink)]">
              Glossary
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              to="/transactions"
              className="hidden px-2 text-[13px] font-medium text-[var(--fs-body)] transition-colors hover:text-[var(--fs-ink)] sm:inline"
            >
              Transactions
            </Link>
            <Button
              asChild
              size="sm"
              className="fs-btn-primary h-9 rounded-md px-4 text-[13px] font-medium"
            >
              <Link to="/dashboard">Open dashboard</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Hero */}
        <section className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:py-24">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--fs-cobalt)]">
              Credit card fraud review
            </p>

            <h1 className="font-display mt-5 text-[2.85rem] leading-[1.04] text-[var(--fs-ink)] sm:text-[3.65rem] lg:text-[4.1rem]">
              Spot suspicious card charges <em className="italic text-[var(--fs-cobalt)]">before</em>{" "}
              they settle.
            </h1>

            <p className="mt-6 max-w-lg text-[15.5px] leading-[1.68] text-[var(--fs-body)]">
              FraudShield is a calm, transparent risk monitoring console built to replace noisy
              alarm dashboards. Every flagged transaction explains its score in plain English so
              analysts can decide faster with fewer false alarms.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="fs-btn-primary h-11 gap-2 rounded-md px-6 text-[14px] font-medium"
              >
                <Link to="/dashboard">
                  Open risk dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => inspectCase(activeCase.id)}
                className="fs-btn-outline h-11 rounded-md px-5 text-[14px] font-medium"
              >
                Inspect {activeCase.id}
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[var(--fs-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[var(--fs-cobalt)]" /> Explained risk factors
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[var(--fs-cobalt)]" /> Live transaction simulator
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[var(--fs-cobalt)]" /> Runs fully client-side
              </span>
            </div>
          </div>

          {/* Interactive Case Slip Preview */}
          <div className="lg:col-span-6">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="inline-flex rounded-md border border-[var(--fs-border)] bg-[var(--fs-rail)] p-0.5 font-mono text-[11px]">
                {HERO_CASES.map((id) => {
                  const active = activeCaseId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveCaseId(id)}
                      className={cn(
                        "whitespace-nowrap rounded px-3 py-1 transition-colors",
                        active
                          ? "bg-[var(--fs-sheet)] font-semibold text-[var(--fs-ink)] shadow-sm"
                          : "text-[var(--fs-muted)] hover:text-[var(--fs-ink)]",
                      )}
                    >
                      {id}
                    </button>
                  );
                })}
              </div>
              <span className="hidden whitespace-nowrap font-mono text-[10.5px] text-[var(--fs-muted)] sm:inline">
                Interactive preview
              </span>
            </div>

            <div className="ledger-sheet overflow-hidden rounded-lg">
              <div className="flex items-center justify-between border-b border-[var(--fs-border)] bg-[var(--fs-subtle)] px-5 py-3">
                <span className="font-mono text-[11px] text-[var(--fs-muted)]">
                  Case {activeCase.id} · Card •••• {activeCase.cardLast4}
                </span>
                <span className={cn("rounded px-2 py-0.5 text-[10.5px] font-semibold", badgeClass)}>
                  {badgeLabel}
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--fs-divider)] pb-5">
                  <div>
                    <p className="text-[12px] font-medium text-[var(--fs-muted)]">
                      {activeCase.merchant} · {activeCase.location}
                    </p>
                    <p className="mt-1 font-mono text-[32px] font-semibold leading-none tracking-tight text-[var(--fs-ink)] tabular-nums">
                      ${activeCase.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--fs-muted)]">
                      Risk score
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 font-mono text-[32px] font-semibold leading-none tabular-nums",
                        scoreTone.text,
                      )}
                    >
                      {activeCase.riskScore}
                      <span className="text-[13px] font-normal text-[var(--fs-faint)]">/100</span>
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-[var(--fs-muted)]">
                  Signal breakdown
                </p>

                <div className="mt-3 space-y-3">
                  {activeCase.riskFactors.map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="font-semibold text-[var(--fs-ink)]">{item.label}</span>
                        <span
                          className={cn(
                            "font-mono text-[12px] font-semibold tabular-nums",
                            scoreTone.text,
                          )}
                        >
                          +{item.impact} pts
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11.5px] text-[var(--fs-muted)]">{item.detail}</p>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-sm bg-[var(--fs-divider)]">
                        <div
                          className={cn("h-full transition-all duration-300", scoreTone.bar)}
                          style={{ width: `${Math.min(100, item.impact * 2.2)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => inspectCase(activeCase.id)}
                  className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--fs-cobalt)] hover:underline"
                >
                  Open full case &amp; record analyst decision
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="mt-2.5 text-right font-mono text-[10.5px] text-[var(--fs-muted)]">
              Simulated demo dataset · {stats.totalTransactions.toLocaleString()} transactions modeled
            </p>
          </div>
        </section>

        {/* Facts Strip */}
        <section className="grid grid-cols-2 divide-y divide-[var(--fs-border)] border-y border-[var(--fs-border)] py-6 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[
            { value: stats.totalTransactions.toLocaleString(), label: "Simulated transactions" },
            { value: `${stats.modelPrecision}%`, label: "Model precision" },
            { value: "0.12%", label: "False positive rate" },
            {
              value: `$${(stats.amountSaved / 1_000_000).toFixed(1)}M`,
              label: "Estimated loss prevented",
            },
          ].map((stat, idx) => (
            <div key={stat.label} className={idx === 0 ? "py-2 sm:pr-6" : "py-2 sm:px-6"}>
              <p className="font-mono text-xl font-semibold tracking-tight text-[var(--fs-ink)] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[12px] text-[var(--fs-muted)]">{stat.label}</p>
            </div>
          ))}
        </section>

        {/* Methodology Explained */}
        <section id="methodology" className="scroll-mt-20 py-16 sm:py-24">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--fs-muted)]">
              Methodology
            </p>
            <h2 className="font-display mt-3 text-[2.2rem] leading-[1.08] text-[var(--fs-ink)] sm:text-[2.7rem]">
              Every metric explained in plain language.
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--fs-body)]">
              Good fraud tooling does not hide behind black-box percentages. Here is what the
              numbers inside FraudShield actually mean.
            </p>
          </div>

          <div className="mt-10 grid divide-y divide-[var(--fs-border)] border-t border-[var(--fs-border)] md:grid-cols-2 md:gap-x-12">
            {METRIC_GUIDES.map((item) => (
              <div key={item.code} className="flex gap-5 py-7">
                <span className="font-mono text-[12px] font-medium text-[var(--fs-cobalt)]">
                  {item.code}
                </span>
                <div>
                  <h3 className="text-[15.5px] font-semibold text-[var(--fs-ink)]">{item.term}</h3>
                  <p className="mt-2 text-[13.5px] leading-[1.65] text-[var(--fs-body)]">
                    {item.meaning}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Clean Multi-Page Workspace Preview */}
        <section
          id="workspace"
          className="scroll-mt-20 border-t border-[var(--fs-border)] py-16 sm:py-24"
        >
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--fs-muted)]">
                Inside the console
              </p>
              <h2 className="font-display mt-3 text-[2.2rem] leading-[1.08] text-[var(--fs-ink)]">
                Split into focused views — no clutter.
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[var(--fs-body)]">
                Instead of crowding charts, tables, alarms, and chat onto one screen, every
                workflow has its own quiet workspace.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-3 lg:col-span-8">
              {WORKFLOW.map((item) => (
                <Link
                  key={item.step}
                  to={item.to}
                  className="ledger-card group flex flex-col justify-between rounded-lg p-5 transition-colors hover:border-[var(--fs-border-strong)]"
                >
                  <div>
                    <p className="font-mono text-[11px] font-medium text-[var(--fs-cobalt)]">
                      {item.step}
                    </p>
                    <h3 className="mt-3 text-[15px] font-semibold text-[var(--fs-ink)]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--fs-body)]">
                      {item.desc}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--fs-ink)] group-hover:text-[var(--fs-cobalt)]">
                    Open{" "}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="pb-20 pt-2">
          <div className="flex flex-col items-start justify-between gap-8 rounded-xl border border-[var(--fs-border)] bg-[var(--fs-cta-bg)] p-8 text-[var(--fs-cta-fg)] sm:p-12 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#60a5fa]">
                Interactive demo
              </p>
              <h2 className="font-display mt-3 text-[2.15rem] leading-[1.08] sm:text-[2.6rem]">
                Explore the risk console right in your browser.
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[var(--fs-cta-muted)]">
                Filter flagged transactions, test custom charges with the risk simulator, record
                analyst decisions, and tune alert thresholds visually.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="h-11 gap-2 rounded-md border-0 bg-[#1d4ed8] px-6 text-[14px] font-medium text-white hover:bg-[#1e40af]"
              >
                <Link to="/dashboard">
                  Open dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-11 rounded-md border-[#334155] bg-transparent px-5 text-[14px] font-medium text-white hover:bg-[#1e293b]"
              >
                <Link to="/transactions">Test a charge</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--fs-border)] bg-[var(--fs-rail)]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
          <FraudBrand to="/" />
          <div className="flex flex-wrap items-center gap-6 text-[13px] text-[var(--fs-body)]">
            <Link to="/dashboard" className="hover:text-[var(--fs-ink)]">
              Overview
            </Link>
            <Link to="/transactions" className="hover:text-[var(--fs-ink)]">
              Transactions
            </Link>
            <Link to="/analyst" className="hover:text-[var(--fs-ink)]">
              Analyst
            </Link>
            <Link to="/settings" className="hover:text-[var(--fs-ink)]">
              Alert rules
            </Link>
            <a
              href="https://iamgautamdutta.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 hover:text-[var(--fs-ink)]"
            >
              Portfolio <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://github.com/iamgautamdutta/FraudShield"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 hover:text-[var(--fs-ink)]"
            >
              GitHub <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="font-mono text-[11px] text-[var(--fs-muted)]">
            MIT · Built by Gautam Dutta · 2027
          </p>
        </div>
      </footer>
    </div>
  );
}
