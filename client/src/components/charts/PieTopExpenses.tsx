"use client";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = ["#60a5fa","#34d399","#f472b6","#f59e0b","#ef4444"];

export interface TopExpenseItem { categoryName: string; total: number }

export default function PieTopExpenses({ data }: { data: TopExpenseItem[] }) {
  return (
    <div className="h-72 w-full rounded-2xl border border-white/10 bg-white/5 p-3">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="total" nameKey="categoryName" outerRadius={100} label>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie> 
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
