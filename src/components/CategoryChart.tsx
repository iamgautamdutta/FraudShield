import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { categoryData } from "@/lib/mockData";

export function CategoryChart() {
  return (
    <div className="glass rounded-xl p-4">
      <div className="mb-4">
        <h3 className="text-sm font-semibold">Fraud by Category</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Transaction category risk analysis</p>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={categoryData}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
          <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(215, 12%, 55%)" }} axisLine={false} tickLine={false} />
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
          <Bar dataKey="fraud" fill="hsl(0, 72%, 55%)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="legit" fill="hsl(160, 70%, 45%)" radius={[4, 4, 0, 0]} opacity={0.5} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
