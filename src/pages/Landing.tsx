import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

import { FraudBrand } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { useFraud } from "@/lib/fraud-context";
import { stats } from "@/lib/mockData";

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
    desc: "Compare hourly fraud against legitimate traffic and see which merchant categories drive chargeback risk.",
    to: "/dashboard",
  },
  {
    step: "Transactions",
    title: "Inspect why a charge flagged",
    desc: "Search, filter, and open any case slip to review exact risk points — then approve, hold, or confirm fraud.",
    to: "/transactions",
  },
  {
    step: "Alert rules",
    title: "Tune sensitivity in real time",
    desc: "Adjust the score cutoff and immediately preview how many queued transactions trigger an alert.",
    to: "/settings",
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { openTransaction } = useFraud();

  function inspectSampleCase() {
    navigate("/transactions");
    window.setTimeout(() => openTransaction("TXN-007"), 50);
  }

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-[#0f172a]">
      {/* Sticky Minimal Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#e2e6ec] bg-[#f6f7f9]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <FraudBrand to="/" />

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-[13px] font-medium text-[#475569] md:flex"
          >
            <a href="#methodology" className="transition-colors hover:text-[#0f172a]">
              Methodology
            </a>
            <a href="#workspace" className="transition-colors hover:text-[#0f172a]">
              Workspace
            </a>
            <Link to="/analyst" className="transition-colors hover:text-[#0f172a]">
              Glossary
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/transactions"
              className="hidden text-[13px] font-medium text-[#475569] transition-colors hover:text-[#0f172a] sm:inline"
            >
              Transactions
            </Link>
            <Button
              asChild
              size="sm"
              className="h-9 rounded-md border-0 bg-[#0f172a] px-4 text-[13px] font-medium text-white hover:bg-[#1e293b]"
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
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#1d4ed8]">
              Credit card fraud review
            </p>

            <h1 className="font-display mt-5 text-[2.85rem] leading-[1.04] text-[#0f172a] sm:text-[3.65rem] lg:text-[4.1rem]">
              Spot suspicious card charges <em className="italic text-[#1d4ed8]">before</em> they
              settle.
            </h1>

            <p className="mt-6 max-w-lg text-[15.5px] leading-[1.68] text-[#475569]">
              FraudShield is a calm, transparent risk monitoring console built to replace noisy
              alarm dashboards. Every flagged transaction explains its score in plain English so
              analysts can decide faster with fewer false alarms.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="h-11 gap-2 rounded-md border-0 bg-[#0f172a] px-6 text-[14px] font-medium text-white hover:bg-[#1e293b]"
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
                onClick={inspectSampleCase}
                className="h-11 rounded-md border-[#cbd5e1] bg-white px-5 text-[14px] font-medium text-[#0f172a] hover:bg-[#eef2f6]"
              >
                Inspect sample case
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[#64748b]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#1d4ed8]" /> Explained risk factors
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#1d4ed8]" /> Interactive review queue
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#1d4ed8]" /> Runs fully client-side
              </span>
            </div>
          </div>

          {/* Authentic Financial Case Slip Preview */}
          <div className="lg:col-span-6">
            <div className="ledger-sheet overflow-hidden rounded-lg">
              <div className="flex items-center justify-between border-b border-[#e5e9ef] bg-[#f8fafc] px-5 py-3">
                <span className="font-mono text-[11px] text-[#64748b]">
                  Case TXN-007 · Card •••• 4821
                </span>
                <span className="rounded bg-[#ffe4e6] px-2 py-0.5 text-[10.5px] font-semibold text-[#9f1239]">
                  Flagged fraud
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#eef1f5] pb-5">
                  <div>
                    <p className="text-[12px] font-medium text-[#64748b]">
                      Wire Transfer · Minsk, BY
                    </p>
                    <p className="mt-1 font-mono text-[32px] font-semibold leading-none tracking-tight text-[#0f172a] tabular-nums">
                      $6,500.00
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748b]">
                      Risk score
                    </p>
                    <p className="mt-0.5 font-mono text-[32px] font-semibold leading-none text-[#be123c] tabular-nums">
                      95<span className="text-[13px] font-normal text-[#94a3b8]">/100</span>
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                  Signal breakdown
                </p>

                <div className="mt-3 space-y-3">
                  {[
                    {
                      label: "Cross-border mismatch",
                      detail: "Location differs from cardholder’s registered home region.",
                      pts: "+38",
                      pct: 38,
                    },
                    {
                      label: "Amount anomaly",
                      detail: "19× higher than the card’s 90-day average charge.",
                      pts: "+31",
                      pct: 31,
                    },
                    {
                      label: "Velocity spike",
                      detail: "3 high-risk attempts within 22 minutes on •••• 4821.",
                      pts: "+26",
                      pct: 26,
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="font-semibold text-[#0f172a]">{item.label}</span>
                        <span className="font-mono text-[12px] font-semibold text-[#be123c] tabular-nums">
                          {item.pts} pts
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11.5px] text-[#64748b]">{item.detail}</p>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-sm bg-[#eef1f5]">
                        <div
                          className="h-full bg-[#be123c]"
                          style={{ width: `${Math.min(100, item.pct * 2.2)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={inspectSampleCase}
                  className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#1d4ed8] hover:underline"
                >
                  Open full case &amp; record analyst decision
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="mt-2.5 text-right font-mono text-[10.5px] text-[#64748b]">
              Simulated demo dataset · {stats.totalTransactions.toLocaleString()} transactions modeled
            </p>
          </div>
        </section>

        {/* Facts Strip */}
        <section className="grid grid-cols-2 divide-y divide-[#e2e6ec] border-y border-[#e2e6ec] py-6 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[
            { value: stats.totalTransactions.toLocaleString(), label: "Simulated transactions" },
            { value: `${stats.modelPrecision}%`, label: "Model precision" },
            { value: "0.12%", label: "False positive rate" },
            { value: `$${(stats.amountSaved / 1_000_000).toFixed(1)}M`, label: "Estimated loss prevented" },
          ].map((stat, idx) => (
            <div key={stat.label} className={idx === 0 ? "py-2 sm:pr-6" : "py-2 sm:px-6"}>
              <p className="font-mono text-xl font-semibold tracking-tight text-[#0f172a] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[12px] text-[#64748b]">{stat.label}</p>
            </div>
          ))}
        </section>

        {/* Methodology Explained */}
        <section id="methodology" className="scroll-mt-20 py-16 sm:py-24">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#64748b]">
              Methodology
            </p>
            <h2 className="font-display mt-3 text-[2.2rem] leading-[1.08] text-[#0f172a] sm:text-[2.7rem]">
              Every metric explained in plain language.
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[#475569]">
              Good fraud tooling does not hide behind black-box percentages. Here is what the
              numbers inside FraudShield actually mean.
            </p>
          </div>

          <div className="mt-10 grid divide-y divide-[#e2e6ec] border-t border-[#e2e6ec] md:grid-cols-2 md:gap-x-12">
            {METRIC_GUIDES.map((item) => (
              <div key={item.code} className="flex gap-5 py-7">
                <span className="font-mono text-[12px] font-medium text-[#1d4ed8]">
                  {item.code}
                </span>
                <div>
                  <h3 className="text-[15.5px] font-semibold text-[#0f172a]">{item.term}</h3>
                  <p className="mt-2 text-[13.5px] leading-[1.65] text-[#475569]">
                    {item.meaning}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Clean Multi-Page Workspace Preview */}
        <section id="workspace" className="scroll-mt-20 border-t border-[#e2e6ec] py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#64748b]">
                Inside the console
              </p>
              <h2 className="font-display mt-3 text-[2.2rem] leading-[1.08] text-[#0f172a]">
                Split into focused views — no clutter.
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[#475569]">
                Instead of crowding charts, tables, alarms, and chat onto one screen, every
                workflow has its own quiet workspace.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-3 lg:col-span-8">
              {WORKFLOW.map((item) => (
                <Link
                  key={item.step}
                  to={item.to}
                  className="ledger-card group flex flex-col justify-between rounded-lg p-5 transition-colors hover:border-[#94a3b8]"
                >
                  <div>
                    <p className="font-mono text-[11px] font-medium text-[#1d4ed8]">{item.step}</p>
                    <h3 className="mt-3 text-[15px] font-semibold text-[#0f172a]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569]">
                      {item.desc}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-[12px] font-medium text-[#0f172a] group-hover:text-[#1d4ed8]">
                    Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="pb-20 pt-2">
          <div className="flex flex-col items-start justify-between gap-8 rounded-xl bg-[#0f172a] p-8 text-white sm:p-12 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#93c5fd]">
                Interactive demo
              </p>
              <h2 className="font-display mt-3 text-[2.15rem] leading-[1.08] sm:text-[2.6rem]">
                Explore the risk console right in your browser.
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[#cbd5e1]">
                Filter flagged transactions, inspect risk point breakdowns, record analyst
                decisions, and test threshold rules against simulated card data.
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
                type="button"
                variant="outline"
                size="lg"
                onClick={inspectSampleCase}
                className="h-11 rounded-md border-[#334155] bg-transparent px-5 text-[14px] font-medium text-white hover:bg-[#1e293b]"
              >
                Inspect TXN-007
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#e2e6ec] bg-[#eef0f4]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
          <FraudBrand to="/" />
          <div className="flex flex-wrap items-center gap-6 text-[13px] text-[#475569]">
            <Link to="/dashboard" className="hover:text-[#0f172a]">
              Overview
            </Link>
            <Link to="/transactions" className="hover:text-[#0f172a]">
              Transactions
            </Link>
            <Link to="/analyst" className="hover:text-[#0f172a]">
              Analyst
            </Link>
            <Link to="/settings" className="hover:text-[#0f172a]">
              Alert rules
            </Link>
            <a
              href="https://iamgautamdutta.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 hover:text-[#0f172a]"
            >
              Portfolio <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://github.com/iamgautamdutta/FraudShield"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 hover:text-[#0f172a]"
            >
              GitHub <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="text-[12px] text-[#64748b]">Built by Gautam Dutta</p>
        </div>
      </footer>
    </div>
  );
}
