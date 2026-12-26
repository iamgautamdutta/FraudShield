import { CheckCircle2, Clock, ShieldAlert } from "lucide-react";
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
  const { setTransactionStatus } = useFraud();

  if (!transaction) return null;

  const status = STATUS_STYLES[transaction.status];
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
    setTransactionStatus(transaction.id, next);
    toast.success(`${transaction.id} marked as ${label}.`);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-[var(--fs-border-strong)] bg-[var(--fs-sheet)] p-0 text-[var(--fs-ink)]">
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

          {/* Analyst Decision Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--fs-border)] pt-4">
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
