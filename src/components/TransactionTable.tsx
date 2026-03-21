import { useState, useEffect } from "react";
import { transactions, Transaction } from "@/lib/mockData";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TransactionDetailModal } from "./TransactionDetailModal";

const statusConfig = {
  fraudulent: { label: "Fraud", className: "bg-destructive/15 text-destructive border-destructive/30" },
  legitimate: { label: "Legit", className: "bg-primary/15 text-primary border-primary/30" },
  pending: { label: "Review", className: "bg-warning/15 text-warning border-warning/30" },
};

function RiskBar({ score }: { score: number }) {
  const color = score > 70 ? "bg-destructive" : score > 40 ? "bg-warning" : "bg-primary";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 rounded-full bg-secondary overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs font-mono text-muted-foreground">{score}%</span>
    </div>
  );
}

export function TransactionTable() {
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent).detail;
      const tx = transactions.find((t) => t.id === id);
      if (tx) {
        setSelectedTx(tx);
        setModalOpen(true);
      }
    };
    document.addEventListener("open-transaction", handler);
    return () => document.removeEventListener("open-transaction", handler);
  }, []);

  return (
    <>
      <div className="glass rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-semibold">Live Transaction Feed</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Click a row for full details · Real-time ML risk scoring</p>
        </div>
        <ScrollArea className="h-[360px]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-xs">
                <th className="text-left p-3 font-medium">ID</th>
                <th className="text-left p-3 font-medium">Merchant</th>
                <th className="text-right p-3 font-medium">Amount</th>
                <th className="text-left p-3 font-medium">Location</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => {
                const status = statusConfig[tx.status];
                return (
                  <tr
                    key={tx.id}
                    onClick={() => { setSelectedTx(tx); setModalOpen(true); }}
                    className="border-b border-border/50 hover:bg-secondary/50 transition-colors cursor-pointer"
                  >
                    <td className="p-3 font-mono text-xs text-muted-foreground">{tx.id}</td>
                    <td className="p-3">
                      <div>
                        <span className="font-medium text-foreground">{tx.merchant}</span>
                        <span className="block text-xs text-muted-foreground">{tx.category} · ****{tx.cardLast4}</span>
                      </div>
                    </td>
                    <td className="p-3 text-right font-mono font-medium">${tx.amount.toLocaleString()}</td>
                    <td className="p-3 text-xs text-muted-foreground">{tx.location}</td>
                    <td className="p-3"><RiskBar score={tx.riskScore} /></td>
                    <td className="p-3">
                      <Badge variant="outline" className={`text-[10px] font-medium ${status.className}`}>
                        {status.label}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </ScrollArea>
      </div>

      <TransactionDetailModal
        transaction={selectedTx}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </>
  );
}
