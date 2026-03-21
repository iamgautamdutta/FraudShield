import { ShieldCheck, AlertTriangle, Activity, CreditCard, DollarSign, Target, LogOut } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { TransactionTable } from "@/components/TransactionTable";
import { FraudChart } from "@/components/FraudChart";
import { CategoryChart } from "@/components/CategoryChart";
import { AiAnalysisPanel } from "@/components/AiAnalysisPanel";
import { FraudAlertBanner, useFraudAlerts } from "@/components/FraudAlertSystem";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { stats } from "@/lib/mockData";

const Index = () => {
  const { user, signOut } = useAuth();
  useFraudAlerts();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border glass sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center glow-primary">
              <ShieldCheck size={18} className="text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight">FraudShield AI</h1>
              <p className="text-[10px] text-muted-foreground">Real-time fraud detection</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
              <span className="text-xs text-muted-foreground">Live monitoring</span>
            </div>
            {user && (
              <div className="flex items-center gap-2 ml-2">
                <span className="text-xs text-muted-foreground hidden sm:inline">{user.email}</span>
                <Button variant="ghost" size="sm" onClick={signOut} className="h-7 px-2 text-muted-foreground hover:text-foreground">
                  <LogOut size={14} />
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container px-4 py-6 space-y-6">
        {/* Alert Banner */}
        <FraudAlertBanner />

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard title="Total Transactions" value={stats.totalTransactions.toLocaleString()} icon={Activity} trend="up" trendValue="12% today" />
          <StatCard title="Fraud Detected" value={stats.fraudDetected} icon={AlertTriangle} variant="danger" trend="down" trendValue="8% vs last week" />
          <StatCard title="False Positives" value={stats.falsePositives} icon={Target} variant="warning" subtitle="0.12% rate" />
          <StatCard title="Model Precision" value={`${stats.modelPrecision}%`} icon={ShieldCheck} variant="success" trend="up" trendValue="6% improvement" />
          <StatCard title="Amount Saved" value={`$${(stats.amountSaved / 1000000).toFixed(1)}M`} icon={DollarSign} variant="success" />
          <StatCard title="Active Cards" value={stats.activeCards.toLocaleString()} icon={CreditCard} />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FraudChart />
          <CategoryChart />
        </div>

        {/* Table + AI Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3">
            <TransactionTable />
          </div>
          <div className="lg:col-span-2">
            <AiAnalysisPanel />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
