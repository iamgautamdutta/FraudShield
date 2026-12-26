import { useState } from "react";
import { Loader2, Send, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFraud } from "@/lib/fraud-context";
import { categoryData, hourlyData, stats } from "@/lib/mockData";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "Summarize today's fraud patterns",
  "Which categories carry the highest fraud rate?",
  "Why is precision better than raw accuracy?",
  "What happened on card 4821?",
];

const GLOSSARY = [
  {
    term: "Precision (87%)",
    def: "Out of all transactions flagged as risky, 87% are genuinely fraudulent. Higher precision means fewer annoyed customers.",
  },
  {
    term: "False positive rate (0.12%)",
    def: "Share of all legitimate transactions wrongly flagged. Kept low to avoid unnecessary declines.",
  },
  {
    term: "Class imbalance (2.3% fraud)",
    def: "Since fraud is rare, naive accuracy looks high even if a model misses every attack. Analysts track PR-AUC and recall instead.",
  },
  {
    term: "Velocity spike",
    def: "Several charges occurring on the same card within minutes — especially across distant cities or countries.",
  },
];

export default function Analyst() {
  const { items } = useFraud();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  function answer(question: string): string {
    const q = question.toLowerCase();
    const flagged = items.filter((t) => t.status === "fraudulent");
    const pending = items.filter((t) => t.status === "pending");
    const peak = [...hourlyData].sort((a, b) => b.fraud - a.fraud)[0];
    const topCats = [...categoryData]
      .sort((a, b) => b.fraud / (b.fraud + b.legit) - a.fraud / (a.fraud + a.legit))
      .slice(0, 3);

    if (/4821|card/.test(q)) {
      const cardTx = items.filter((t) => t.cardLast4 === "4821");
      const total = cardTx.reduce((s, t) => s + t.amount, 0);
      return `Card ending in 4821 triggered ${cardTx.length} alerts totaling $${total.toLocaleString("en-US", { minimumFractionDigits: 2 })} within 22 minutes:\n\n${cardTx.map((t) => `• ${t.id} — $${t.amount.toLocaleString()} at ${t.merchant} (${t.location}, risk ${t.riskScore}/100)`).join("\n")}\n\nRecommended action: freeze card •••• 4821 and require step-up verification before issuing a replacement.`;
    }

    if (/categor|riskiest|merchant/.test(q)) {
      return `Highest fraud rates by merchant category:\n\n${topCats.map((c) => `• ${c.name}: ${((c.fraud / (c.fraud + c.legit)) * 100).toFixed(1)}% (${c.fraud} flagged vs ${c.legit} legitimate)`).join("\n")}\n\nEven though Online has more total volume, Transfer carries the highest fraud rate per transaction.`;
    }

    if (/precision|accuracy|metric|imbalance|false/.test(q)) {
      return `In this sample window, fraud is only ${((stats.fraudDetected / stats.totalTransactions) * 100).toFixed(2)}% of traffic (${stats.fraudDetected} of ${stats.totalTransactions.toLocaleString()}).\n\nA dummy model predicting "legitimate" every time would hit 97.7% accuracy while catching zero fraud. That is why FraudShield emphasizes Precision (${stats.modelPrecision}%) and a low False Positive Rate (0.12%).`;
    }

    const volume = flagged.reduce((s, t) => s + t.amount, 0);
    return `Current review snapshot:\n\n• ${stats.fraudDetected} detections across ${stats.totalTransactions.toLocaleString()} total transactions\n• Peak window: ${peak.hour} (${peak.fraud} flagged attempts)\n• Confirmed fraud in ledger: ${flagged.length} cases ($${volume.toLocaleString("en-US", { minimumFractionDigits: 2 })})\n• Pending review: ${pending.length} cases`;
  }

  function ask(raw: string) {
    const text = raw.trim();
    if (!text || loading) return;
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);
    window.setTimeout(() => {
      setMessages((prev) => [...prev, { role: "assistant", content: answer(text) }]);
      setLoading(false);
    }, 180);
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e2e6ec] pb-6">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#64748b]">
            Insights
          </p>
          <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[#0f172a] sm:text-[2.6rem]">
            Analyst &amp; guide
          </h1>
          <p className="mt-2 text-[14px] text-[#475569]">
            Query the current dataset locally and read plain-English definitions of every risk
            metric.
          </p>
        </div>
        {messages.length > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMessages([])}
            className="h-9 gap-1.5 rounded-md border-[#cbd5e1] bg-white px-3.5 text-xs text-[#475569] hover:border-[#be123c] hover:text-[#be123c]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear chat
          </Button>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Local Analyst Q&A */}
        <div className="ledger-card flex h-[480px] flex-col overflow-hidden rounded-lg lg:col-span-7">
          <div className="border-b border-[#e2e6ec] px-5 py-3.5">
            <h2 className="text-[13.5px] font-semibold text-[#0f172a]">Dataset Q&amp;A</h2>
            <p className="text-[11.5px] text-[#64748b]">
              Instant local summaries computed from your live transaction state.
            </p>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pb-5 pt-6">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="font-display text-[22px] text-[#0f172a]">
                  Ask about any card, category, or metric.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => ask(s)}
                      className="rounded-md border border-[#d8dde6] bg-[#f8fafc] px-3 py-1.5 text-[12px] font-medium text-[#334155] transition-colors hover:border-[#1d4ed8] hover:text-[#0f172a]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <span className="mb-1 font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
                    {msg.role === "user" ? "You" : "FraudShield"}
                  </span>
                  <div
                    className={
                      msg.role === "user"
                        ? "max-w-[85%] rounded-lg bg-[#0f172a] px-4 py-2.5 text-[13px] leading-relaxed text-white"
                        : "max-w-[88%] whitespace-pre-line rounded-lg border border-[#e2e6ec] bg-[#f8fafc] px-4 py-3 text-[13px] leading-relaxed text-[#1e293b]"
                    }
                  >
                    {msg.content}
                  </div>
                </div>
              ))
            )}
            {loading ? (
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#64748b]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1d4ed8]" /> Computing…
              </div>
            ) : null}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex gap-2 border-t border-[#e2e6ec] bg-[#f8fafc] p-3"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about card 4821, riskiest categories, or precision…"
              className="h-9 rounded-md border-[#cbd5e1] bg-white text-[13px] text-[#0f172a]"
            />
            <Button
              type="submit"
              disabled={!input.trim() || loading}
              className="h-9 rounded-md border-0 bg-[#0f172a] px-3.5 text-white hover:bg-[#1e293b]"
              aria-label="Send question"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>

        {/* Plain-English Glossary */}
        <div className="ledger-card rounded-lg p-6 lg:col-span-5">
          <h2 className="text-[14px] font-semibold text-[#0f172a]">Metrics glossary</h2>
          <p className="mt-1 text-[12px] text-[#64748b]">
            Quick definitions for every number shown across the dashboard.
          </p>
          <dl className="mt-5 divide-y divide-[#eef1f5]">
            {GLOSSARY.map((item) => (
              <div key={item.term} className="py-3.5 first:pt-0 last:pb-0">
                <dt className="text-[13px] font-semibold text-[#0f172a]">{item.term}</dt>
                <dd className="mt-1 text-[12.5px] leading-relaxed text-[#475569]">{item.def}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
