import { Transaction } from "@/lib/mockData";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { MapPin, CreditCard, Clock, DollarSign, ShieldAlert, Tag, Store } from "lucide-react";

const statusConfig = {
  fraudulent: { label: "Fraudulent", className: "bg-destructive/15 text-destructive border-destructive/30" },
  legitimate: { label: "Legitimate", className: "bg-primary/15 text-primary border-primary/30" },
  pending: { label: "Under Review", className: "bg-warning/15 text-warning border-warning/30" },
};

function RiskGauge({ score }: { score: number }) {
  const color = score > 70 ? "text-destructive" : score > 40 ? "text-warning" : "text-primary";
  const bgColor = score > 70 ? "bg-destructive" : score > 40 ? "bg-warning" : "bg-primary";
  const label = score > 70 ? "High Risk" : score > 40 ? "Medium Risk" : "Low Risk";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(var(--secondary))" strokeWidth="8" />
          <circle
            cx="50" cy="50" r="40" fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={`${score * 2.51} 251`}
            strokeLinecap="round"
            className={color}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-xl font-bold font-mono ${color}`}>{score}</span>
        </div>
      </div>
      <Badge variant="outline" className={`text-xs ${bgColor}/15 ${color} border-current/30`}>
        {label}
      </Badge>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-border/50 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
        <Icon size={14} className="text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground truncate">{value}</p>
      </div>
    </div>
  );
}

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransactionDetailModal({ transaction, open, onOpenChange }: TransactionDetailModalProps) {
  if (!transaction) return null;

  const status = statusConfig[transaction.status];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-base">Transaction {transaction.id}</DialogTitle>
              <DialogDescription className="text-xs">{transaction.timestamp}</DialogDescription>
            </div>
            <Badge variant="outline" className={`text-xs font-medium ${status.className}`}>
              {status.label}
            </Badge>
          </div>
        </DialogHeader>

        <div className="flex items-center justify-between py-4 border-b border-border">
          <div>
            <p className="text-2xl font-bold font-mono text-foreground">
              ${transaction.amount.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{transaction.merchant}</p>
          </div>
          <RiskGauge score={transaction.riskScore} />
        </div>

        <div className="space-y-0">
          <DetailRow icon={Store} label="Merchant" value={transaction.merchant} />
          <DetailRow icon={Tag} label="Category" value={transaction.category} />
          <DetailRow icon={MapPin} label="Location" value={transaction.location} />
          <DetailRow icon={CreditCard} label="Card" value={`•••• •••• •••• ${transaction.cardLast4}`} />
          <DetailRow icon={Clock} label="Timestamp" value={transaction.timestamp} />
          <DetailRow icon={DollarSign} label="Amount" value={`$${transaction.amount.toLocaleString()}`} />
          <DetailRow icon={ShieldAlert} label="Risk Score" value={`${transaction.riskScore}% risk probability`} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
