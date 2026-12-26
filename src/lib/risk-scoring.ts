import type { RiskFactor, Transaction } from "@/lib/mockData";

export interface RiskScoringInput {
  amount: number;
  category: string;
  crossBorder: boolean;
  velocityHigh: boolean;
  newMerchant: boolean;
  threshold: number;
}

export interface RiskScoringOutput {
  score: number;
  status: Transaction["status"];
  factors: RiskFactor[];
}

export function scoreSimulatedTx({
  amount,
  category,
  crossBorder,
  velocityHigh,
  newMerchant,
  threshold,
}: RiskScoringInput): RiskScoringOutput {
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
    score >= threshold
      ? "fraudulent"
      : score >= Math.max(40, threshold - 20)
        ? "pending"
        : "legitimate";

  return { score, status, factors };
}
