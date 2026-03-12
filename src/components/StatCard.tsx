import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: "up" | "down";
  trendValue?: string;
  variant?: "default" | "danger" | "success" | "warning";
}

const variantStyles = {
  default: "border-border hover:border-primary/30",
  danger: "border-destructive/20 hover:border-destructive/40",
  success: "border-primary/20 hover:border-primary/40",
  warning: "border-warning/20 hover:border-warning/40",
};

const iconVariant = {
  default: "text-accent",
  danger: "text-destructive",
  success: "text-primary",
  warning: "text-warning",
};

export function StatCard({ title, value, subtitle, icon: Icon, trend, trendValue, variant = "default" }: StatCardProps) {
  return (
    <div className={`glass rounded-xl p-5 transition-all duration-300 ${variantStyles[variant]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-1 text-2xl font-bold font-mono tracking-tight">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}
          {trend && trendValue && (
            <p className={`mt-1 text-xs font-medium ${trend === "up" ? "text-primary" : "text-destructive"}`}>
              {trend === "up" ? "↑" : "↓"} {trendValue}
            </p>
          )}
        </div>
        <div className={`p-2.5 rounded-lg bg-secondary ${iconVariant[variant]}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}
