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
    badge: "bg-[#ffe4e6] text-[#9f1239]",
    icon: ShieldAlert,
  },
  pending: {
    label: "Needs review",
    badge: "bg-[#fef3c7] text-[#92400e]",
    icon: Clock,
  },
  legitimate: {
    label: "Approved",
    badge: "bg-[#d1fae5] text-[#065f46]",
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
      ? "text-[#be123c]"
      : transaction.riskScore >= 40
        ? "text-[#b45309]"
        : "text-[#047857]";
  const barColor =
    transaction.riskScore >= 70
      ? "bg-[#be123c]"
      : transaction.riskScore >= 40
        ? "bg-[#d97706]"
        : "bg-[#059669]";

  function decide(next: Transaction["status"], label: string) {
    if (!transaction) return;
    setTransactionStatus(transaction.id, next);
    toast.success(`${transaction.id} marked as ${label}.`);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-[#dde2e9] bg-white p-0 text-[#0f172a]">
        <div className="border-b border-[#e8ecf1] px-6 py-5">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4 pr-6">
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#64748b]">
                  Case {transaction.id}
                </p>
                <DialogTitle className="mt-1 text-lg font-semibold text-[#0f172a]">
                  {transaction.merchant}
                </DialogTitle>
                <DialogDescription className="mt-0.5 font-mono text-[11px] text-[#64748b]">
                  {transaction.timestamp} · Card •••• {transaction.cardLast4}
                </DialogDescription>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded px-2 py-0.5 text-[11px] font-semibold",
                  status.badge,
                )}
              >
                {status.label}
              </span>
            </div>
          </DialogHeader>
        </div>

        <div className="space-y-5 px-6 py-5">
          {/* Amount & Risk score */}
          <div className="flex items-end justify-between rounded-md border border-[#e5e9ef] bg-[#f8fafc] p-4">
            <div>
              <p className="text-[11px] font-medium text-[#64748b]">Transaction amount</p>
              <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-[#0f172a] tabular-nums">
                ${transaction.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
              <p className="mt-0.5 text-[12px] text-[#64748b]">
                {transaction.category} · {transaction.location}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-medium text-[#64748b]">Risk score</p>
              <p className={cn("mt-1 font-mono text-3xl font-semibold leading-none tabular-nums", scoreColor)}>
                {transaction.riskScore}
                <span className="ml-0.5 text-xs font-normal text-[#94a3b8]">/100</span>
              </p>
              <div className="ml-auto mt-2 h-1.5 w-24 overflow-hidden rounded-sm bg-[#e2e8f0]">
                <div className={cn("h-full", barColor)} style={{ width: `${transaction.riskScore}%` }} />
              </div>
            </div>
          </div>

          {/* Plain-English Summary */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
              Why it received this score
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#334155]">
              {transaction.summary}
            </p>
          </div>

          {/* Signal Breakdown */}
          <div className="divide-y divide-[#eef1f5] rounded-md border border-[#e5e9ef]">
            {transaction.riskFactors.map((factor) => (
              <div key={factor.label} className="flex items-start justify-between gap-4 px-3.5 py-2.5">
                <div>
                  <p className="text-[12.5px] font-semibold text-[#0f172a]">{factor.label}</p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#64748b]">
                    {factor.detail}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-semibold text-[#334155] tabular-nums">
                  +{factor.impact} pts
                </span>
              </div>
            ))}
          </div>

          {/* Analyst Decision Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8ecf1] pt-4">
            <span className="text-[11.5px] text-[#64748b]">Analyst decision:</span>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => decide("legitimate", "Approved")}
                className="h-8 rounded-md border-[#a7f3d0] bg-[#ecfdf5] text-xs font-medium text-[#065f46] hover:bg-[#d1fae5]"
              >
                Approve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => decide("pending", "Needs review")}
                className="h-8 rounded-md border-[#fde68a] bg-[#fffbeb] text-xs font-medium text-[#92400e] hover:bg-[#fef3c7]"
              >
                Hold for review
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => decide("fraudulent", "Fraudulent")}
                className="h-8 rounded-md border-[#fecdd3] bg-[#fff1f2] text-xs font-medium text-[#9f1239] hover:bg-[#ffe4e6]"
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
