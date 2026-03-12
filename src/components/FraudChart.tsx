import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { hourlyData } from "@/lib/mockData";

export function FraudChart() {
  return (
    <div className="glass rounded-xl p-4">
      <div className="mb-4">
        <h3 className="text-sm font-semibold">Fraud vs Legitimate Transactions</h3>
        <p className="text-xs text-muted-foreground mt-0.5">24-hour activity overview</p>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={hourlyData}>
          <defs>
            <linearGradient id="fraudGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(0, 72%, 55%)" stopOpacity={0.4} />
              <stop offset="100%" stopColor="hsl(0, 72%, 55%)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="legitGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(160, 70%, 45%)" stopOpacity={0.4} />
              <stop offset="100%" stopColor="hsl(160, 70%, 45%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
          <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "hsl(215, 12%, 55%)" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: "hsl(215, 12%, 55%)" }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              background: "hsl(220, 18%, 10%)",
              border: "1px solid hsl(220, 14%, 18%)",
              borderRadius: "8px",
              fontSize: "12px",
              color: "hsl(210, 20%, 92%)",
            }}
          />
          <Area type="monotone" dataKey="legit" stroke="hsl(160, 70%, 45%)" fill="url(#legitGrad)" strokeWidth={2} />
          <Area type="monotone" dataKey="fraud" stroke="hsl(0, 72%, 55%)" fill="url(#fraudGrad)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
