import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Copy, Download, Printer, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFraud } from "@/lib/fraud-context";
import type { Transaction } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  fraudulent: {
    label: "Flagged fraud",
    badge: "bg-[var(--fs-danger-soft)] text-[var(--fs-danger-text)]",
    icon: ShieldAlert,
  },
  pending: {
    label: "Needs review",
    badge: "bg-[var(--fs-warn-soft)] text-[var(--fs-warn-text)]",
    icon: Clock,
  },
  legitimate: {
    label: "Approved",
    badge: "bg-[var(--fs-ok-soft)] text-[var(--fs-ok-text)]",
    icon: CheckCircle2,
  },
} as const;

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransactionDetailModal({
  transaction,
  open,
  onOpenChange,
}: TransactionDetailModalProps) {
  const { setTransactionStatus, caseNotes, auditHistory, saveCaseNote } = useFraud();
  const [noteDraft, setNoteDraft] = useState("");

  useEffect(() => {
    if (!transaction) return;
    setNoteDraft(caseNotes[transaction.id] ?? "");
  }, [transaction, caseNotes]);

  if (!transaction) return null;

  const status = STATUS_STYLES[transaction.status];
  const trail = auditHistory[transaction.id] ?? [];
  const scoreColor =
    transaction.riskScore >= 70
      ? "text-[var(--fs-danger)]"
      : transaction.riskScore >= 40
        ? "text-[var(--fs-warn)]"
        : "text-[var(--fs-ok)]";
  const barColor =
    transaction.riskScore >= 70
      ? "bg-[var(--fs-danger)]"
      : transaction.riskScore >= 40
        ? "bg-[var(--fs-warn)]"
        : "bg-[var(--fs-ok)]";

  function decide(next: Transaction["status"], label: string) {
    if (!transaction) return;
    if (noteDraft.trim()) saveCaseNote(transaction.id, noteDraft.trim());
    setTransactionStatus(transaction.id, next, noteDraft.trim() || undefined);
    toast.success(`${transaction.id} marked as ${label}.`);
  }

  async function copyIncidentMarkdown() {
    if (!transaction) return;
    const md = [
      `## Incident Report — ${transaction.id}`,
      `- **Merchant:** ${transaction.merchant}`,
      `- **Amount:** $${transaction.amount.toFixed(2)}`,
      `- **Card:** •••• ${transaction.cardLast4}`,
      `- **Location:** ${transaction.location} (${transaction.category})`,
      `- **Risk Score:** ${transaction.riskScore}/100`,
      `- **Status:** ${status.label}`,
      noteDraft.trim() ? `- **Analyst Note:** ${noteDraft.trim()}` : "",
      "",
      "### Risk Signals",
      ...transaction.riskFactors.map((f) => `- **${f.label}** (+${f.impact} pts): ${f.detail}`),
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(md);
      toast.success("Markdown incident report copied.");
    } catch {
      toast.error("Could not copy report.");
    }
  }

  function downloadJsonReport() {
    if (!transaction) return;
    const payload = {
      ...transaction,
      analystNote: noteDraft.trim() || null,
      decisionTrail: trail,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${transaction.id.toLowerCase()}-report.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${transaction.id}-report.json`);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto border-[var(--fs-border-strong)] bg-[var(--fs-sheet)] p-0 text-[var(--fs-ink)]">
        <div className="border-b border-[var(--fs-border)] px-6 py-5">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4 pr-6">
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--fs-muted)]">
                  Case {transaction.id}
                </p>
                <DialogTitle className="mt-1 text-lg font-semibold text-[var(--fs-ink)]">
                  {transaction.merchant}
                </DialogTitle>
                <DialogDescription className="mt-0.5 font-mono text-[11px] text-[var(--fs-muted)]">
                  {transaction.timestamp} · Card •••• {transaction.cardLast4}
                </DialogDescription>
              </div>
              <span className={cn("shrink-0 rounded px-2 py-0.5 text-[11px] font-semibold", status.badge)}>
                {status.label}
              </span>
            </div>
          </DialogHeader>
        </div>

        <div className="space-y-5 px-6 py-5">
          {/* Amount & Risk score */}
          <div className="flex items-end justify-between rounded-md border border-[var(--fs-border)] bg-[var(--fs-subtle)] p-4">
            <div>
              <p className="text-[11px] font-medium text-[var(--fs-muted)]">Transaction amount</p>
              <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-[var(--fs-ink)] tabular-nums">
                ${transaction.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
              <p className="mt-0.5 text-[12px] text-[var(--fs-muted)]">
                {transaction.category} · {transaction.location}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-medium text-[var(--fs-muted)]">Risk score</p>
              <p className={cn("mt-1 font-mono text-3xl font-semibold leading-none tabular-nums", scoreColor)}>
                {transaction.riskScore}
                <span className="ml-0.5 text-xs font-normal text-[var(--fs-faint)]">/100</span>
              </p>
              <div className="ml-auto mt-2 h-1.5 w-24 overflow-hidden rounded-sm bg-[var(--fs-border)]">
                <div className={cn("h-full", barColor)} style={{ width: `${transaction.riskScore}%` }} />
              </div>
            </div>
          </div>

          {/* Plain-English Summary */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fs-muted)]">
              Why it received this score
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--fs-body)]">
              {transaction.summary}
            </p>
          </div>

          {/* Signal Breakdown */}
          <div className="divide-y divide-[var(--fs-divider)] rounded-md border border-[var(--fs-border)]">
            {transaction.riskFactors.map((factor) => (
              <div key={factor.label} className="flex items-start justify-between gap-4 px-3.5 py-2.5">
                <div>
                  <p className="text-[12.5px] font-semibold text-[var(--fs-ink)]">{factor.label}</p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--fs-muted)]">
                    {factor.detail}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--fs-ink-soft)] tabular-nums">
                  +{factor.impact} pts
                </span>
              </div>
            ))}
          </div>

          {/* Analyst Case Note */}
          <div className="no-print space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="fs-case-note"
                className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fs-muted)]"
              >
                Analyst note
              </label>
              <button
                type="button"
                onClick={() => {
                  saveCaseNote(transaction.id, noteDraft.trim());
                  toast.success("Case note saved locally.");
                }}
                className="text-[11px] font-medium text-[var(--fs-cobalt)] hover:underline"
              >
                Save note
              </button>
            </div>
            <textarea
              id="fs-case-note"
              rows={2}
              value={noteDraft}
              onChange={(event) => setNoteDraft(event.target.value)}
              placeholder="e.g., Confirmed with cardholder via SMS OTP…"
              className="w-full rounded-md border border-[var(--fs-border-strong)] bg-[var(--fs-subtle)] px-3 py-2 text-[12.5px] text-[var(--fs-ink)] placeholder:text-[var(--fs-faint)] focus:border-[var(--fs-cobalt)] focus:outline-none"
            />
          </div>

          {/* Decision Audit Trail */}
          {trail.length > 0 ? (
            <div className="space-y-1.5 rounded-md border border-[var(--fs-border)] bg-[var(--fs-subtle)] px-3.5 py-2.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--fs-muted)]">
                Decision trail
              </p>
              {trail.slice(0, 4).map((entry, idx) => (
                <div
                  key={`${entry.at}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]"
                >
                  <span className="font-medium text-[var(--fs-ink)]">
                    {STATUS_STYLES[entry.status].label}
                    {entry.note ? (
                      <span className="ml-1.5 font-normal text-[var(--fs-muted)]">
                        — {entry.note}
                      </span>
                    ) : null}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--fs-faint)]">
                    {new Date(entry.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          {/* Export row */}
          <div className="no-print flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void copyIncidentMarkdown()}
              className="fs-btn-outline h-8 gap-1.5 rounded-md px-2.5 text-[11.5px]"
            >
              <Copy className="h-3 w-3" />
              Copy Markdown
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={downloadJsonReport}
              className="fs-btn-outline h-8 gap-1.5 rounded-md px-2.5 text-[11.5px]"
            >
              <Download className="h-3 w-3" />
              Export JSON
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => window.print()}
              className="fs-btn-outline h-8 gap-1.5 rounded-md px-2.5 text-[11.5px]"
            >
              <Printer className="h-3 w-3" />
              Print
            </Button>
          </div>

          {/* Analyst Decision Actions */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-[var(--fs-border)] pt-4">
            <span className="text-[11.5px] text-[var(--fs-muted)]">Analyst decision:</span>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => decide("legitimate", "Approved")}
                className="h-8 rounded-md border-[var(--fs-ok-border)] bg-[var(--fs-ok-banner)] text-xs font-medium text-[var(--fs-ok-text)] hover:bg-[var(--fs-ok-soft)]"
              >
                Approve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => decide("pending", "Needs review")}
                className="h-8 rounded-md border-[var(--fs-warn-border)] bg-[var(--fs-warn-banner)] text-xs font-medium text-[var(--fs-warn-text)] hover:bg-[var(--fs-warn-soft)]"
              >
                Hold for review
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => decide("fraudulent", "Fraudulent")}
                className="h-8 rounded-md border-[var(--fs-danger-border)] bg-[var(--fs-danger-banner)] text-xs font-medium text-[var(--fs-danger-text)] hover:bg-[var(--fs-danger-soft)]"
              >
                Confirm fraud
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
