import { useEffect, useRef } from "react";
import { transactions } from "@/lib/mockData";
import { toast } from "sonner";
import { ShieldAlert } from "lucide-react";
import type { AlertSettings } from "@/components/SettingsPanel";

export function useFraudAlerts(settings: AlertSettings) {
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current || !settings.enableToastAlerts) return;
    hasRun.current = true;

    const highRisk = transactions.filter((tx) => tx.riskScore > settings.riskThreshold);

    highRisk.forEach((tx, i) => {
      setTimeout(() => {
        toast.error(`🚨 High-Risk Transaction Detected`, {
          description: `${tx.id} · $${tx.amount.toLocaleString()} at ${tx.merchant} (${tx.location}) — Risk: ${tx.riskScore}%`,
          duration: 8000,
          action: {
            label: "View",
            onClick: () => {
              document.dispatchEvent(
                new CustomEvent("open-transaction", { detail: tx.id })
              );
            },
          },
        });
      }, 2000 + i * 3000);
    });
  }, []);
}

export function FraudAlertBanner({ threshold = 70 }: { threshold?: number }) {
  const highRiskCount = transactions.filter((tx) => tx.riskScore > threshold).length;

  if (highRiskCount === 0) return null;

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-destructive/10 border border-destructive/20 rounded-lg">
      <ShieldAlert size={16} className="text-destructive flex-shrink-0" />
      <p className="text-xs text-destructive font-medium">
        {highRiskCount} high-risk transaction{highRiskCount > 1 ? "s" : ""} detected in the last hour — immediate review recommended
      </p>
    </div>
  );
}
