import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFraud } from "@/lib/fraud-context";
import type { RiskFactor, Transaction } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const CATEGORIES = ["Transfer", "Electronics", "Finance", "Online", "Luxury", "Shopping", "Food & Drink"];

function scoreSimulatedTx({
  amount,
  category,
  crossBorder,
  velocityHigh,
  newMerchant,
  threshold,
}: {
  amount: number;
  category: string;
  crossBorder: boolean;
  velocityHigh: boolean;
  newMerchant: boolean;
  threshold: number;
}) {
  const factors: RiskFactor[] = [];

  if (amount >= 4000) {
    factors.push({
      label: "Large ticket anomaly",
      impact: 32,
      detail: `$${amount.toLocaleString()} is far above a typical cardholder transaction.`,
    });
  } else if (amount >= 1000) {
    factors.push({
      label: "Elevated amount",
      impact: 18,
      detail: `$${amount.toLocaleString()} exceeds routine retail purchase bands.`,
    });
  } else {
    factors.push({
      label: "Normal amount band",
      impact: 4,
      detail: `$${amount.toLocaleString()} sits within everyday card spend.`,
    });
  }

  if (category === "Transfer" || category === "Finance" || category === "Electronics") {
    factors.push({
      label: "High-risk category",
      impact: 22,
      detail: `${category} merchants carry higher historical chargeback and resale risk.`,
    });
  } else if (category === "Luxury" || category === "Online") {
    factors.push({
      label: "Moderate-risk category",
      impact: 12,
      detail: `${category} charges receive extra verification on unfamiliar cards.`,
    });
  }

  if (crossBorder) {
    factors.push({
      label: "Cross-border mismatch",
      impact: 26,
      detail: "Settlement region differs from the cardholder's registered home country.",
    });
  }
  if (velocityHigh) {
    factors.push({
      label: "Velocity spike",
      impact: 20,
      detail: "Multiple rapid attempts observed on the same card within 30 minutes.",
    });
  }
  if (newMerchant) {
    factors.push({
      label: "First-time merchant",
      impact: 10,
      detail: "No prior verified transaction history exists for this merchant descriptor.",
    });
  }

  const score = Math.min(99, Math.max(2, factors.reduce((sum, f) => sum + f.impact, 0)));
  const status: Transaction["status"] =
    score >= threshold ? "fraudulent" : score >= Math.max(40, threshold - 20) ? "pending" : "legitimate";

  return { score, status, factors };
}

export function SimulateTransactionDialog() {
  const { items, settings, addTransaction, openTransaction } = useFraud();
  const [open, setOpen] = useState(false);
  const [merchant, setMerchant] = useState("Apex Electronics");
  const [amountInput, setAmountInput] = useState("2450");
  const [category, setCategory] = useState("Electronics");
  const [location, setLocation] = useState("Bucharest, RO");
  const [cardLast4, setCardLast4] = useState("4821");
  const [crossBorder, setCrossBorder] = useState(true);
  const [velocityHigh, setVelocityHigh] = useState(false);
  const [newMerchant, setNewMerchant] = useState(true);

  const amount = Math.max(1, Number(amountInput) || 0);
  const result = useMemo(
    () =>
      scoreSimulatedTx({
        amount,
        category,
        crossBorder,
        velocityHigh,
        newMerchant,
        threshold: settings.riskThreshold,
      }),
    [amount, category, crossBorder, velocityHigh, newMerchant, settings.riskThreshold],
  );

  const tone =
    result.score >= settings.riskThreshold
      ? {
          text: "text-[var(--fs-danger)]",
          bg: "bg-[var(--fs-danger-soft)] text-[var(--fs-danger-text)]",
          label: "Would flag fraud",
        }
      : result.score >= Math.max(40, settings.riskThreshold - 20)
        ? {
            text: "text-[var(--fs-warn)]",
            bg: "bg-[var(--fs-warn-soft)] text-[var(--fs-warn-text)]",
            label: "Needs review",
          }
        : {
            text: "text-[var(--fs-ok)]",
            bg: "bg-[var(--fs-ok-soft)] text-[var(--fs-ok-text)]",
            label: "Likely approved",
          };

  function handleAdd() {
    const nextNum = items.length + 1;
    const id = `TXN-${String(nextNum).padStart(3, "0")}`;
    const stamp = new Date().toISOString().replace("T", " ").slice(0, 19);
    const tx: Transaction = {
      id,
      timestamp: stamp,
      amount,
      merchant: merchant.trim() || "Test Merchant",
      category,
      location: location.trim() || (crossBorder ? "International" : "New York, US"),
      cardLast4: cardLast4.replace(/\D/g, "").slice(-4).padStart(4, "0"),
      riskScore: result.score,
      status: result.status,
      summary: `Simulated ${category.toLowerCase()} charge evaluated against your ${settings.riskThreshold}+ alert threshold.`,
      riskFactors: result.factors,
    };
    addTransaction(tx);
    setOpen(false);
    toast.success(`${id} added to ledger (${tx.riskScore}/100).`);
    openTransaction(tx.id);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="sm" className="fs-btn-primary h-9 gap-1.5 rounded-md px-3.5 text-[12.5px] font-medium">
          <Plus className="h-3.5 w-3.5" />
          Test a charge
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg border-[var(--fs-border-strong)] bg-[var(--fs-sheet)] text-[var(--fs-ink)]">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">Risk score simulator</DialogTitle>
          <DialogDescription className="text-xs text-[var(--fs-muted)]">
            Test how amount, category, and behavior signals move a charge against your{" "}
            {settings.riskThreshold}+ alert threshold.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="sim-merchant" className="text-xs text-[var(--fs-ink-soft)]">Merchant</Label>
              <Input
                id="sim-merchant"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                className="h-9 border-[var(--fs-border-strong)] bg-[var(--fs-subtle)] text-[13px] text-[var(--fs-ink)]"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sim-amount" className="text-xs text-[var(--fs-ink-soft)]">Amount (USD)</Label>
              <Input
                id="sim-amount"
                type="number"
                min={1}
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="h-9 border-[var(--fs-border-strong)] bg-[var(--fs-subtle)] font-mono text-[13px] text-[var(--fs-ink)]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="sim-category" className="text-xs text-[var(--fs-ink-soft)]">Category</Label>
              <select
                id="sim-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-9 w-full rounded-md border border-[var(--fs-border-strong)] bg-[var(--fs-subtle)] px-2.5 text-[13px] text-[var(--fs-ink)]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sim-location" className="text-xs text-[var(--fs-ink-soft)]">Location</Label>
              <Input
                id="sim-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-9 border-[var(--fs-border-strong)] bg-[var(--fs-subtle)] text-[13px] text-[var(--fs-ink)]"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sim-card" className="text-xs text-[var(--fs-ink-soft)]">Card last 4</Label>
              <Input
                id="sim-card"
                maxLength={4}
                value={cardLast4}
                onChange={(e) => setCardLast4(e.target.value)}
                className="h-9 border-[var(--fs-border-strong)] bg-[var(--fs-subtle)] font-mono text-[13px] text-[var(--fs-ink)]"
              />
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { label: "Cross-border", checked: crossBorder, toggle: setCrossBorder },
              { label: "Velocity spike", checked: velocityHigh, toggle: setVelocityHigh },
              { label: "New merchant", checked: newMerchant, toggle: setNewMerchant },
            ].map((sig) => (
              <button
                key={sig.label}
                type="button"
                onClick={() => sig.toggle((v) => !v)}
                className={cn(
                  "rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors",
                  sig.checked
                    ? "border-[var(--fs-cobalt-border)] bg-[var(--fs-cobalt-soft)] text-[var(--fs-cobalt)]"
                    : "border-[var(--fs-border)] bg-[var(--fs-sheet)] text-[var(--fs-body)] hover:border-[var(--fs-border-strong)]",
                )}
              >
                {sig.checked ? "✓ " : ""}{sig.label}
              </button>
            ))}
          </div>

          {/* Live Preview Readout */}
          <div className="rounded-md border border-[var(--fs-border)] bg-[var(--fs-subtle)] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--fs-muted)]">
                  Live score preview
                </p>
                <span className={cn("mt-1 inline-block rounded px-2 py-0.5 text-[11px] font-semibold", tone.bg)}>
                  {tone.label}
                </span>
              </div>
              <p className={cn("font-mono text-3xl font-semibold tabular-nums", tone.text)}>
                {result.score}
                <span className="ml-0.5 text-xs font-normal text-[var(--fs-faint)]">/100</span>
              </p>
            </div>
            <div className="mt-3 space-y-1 border-t border-[var(--fs-border)] pt-2.5 text-[11.5px] text-[var(--fs-body)]">
              {result.factors.map((f) => (
                <div key={f.label} className="flex justify-between">
                  <span>{f.label}</span>
                  <span className="font-mono font-semibold text-[var(--fs-ink)]">+{f.impact} pts</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)} className="fs-btn-outline">
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleAdd}
              className="border-0 bg-[#1d4ed8] text-white hover:bg-[#1e40af]"
            >
              Add to ledger &amp; inspect
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
