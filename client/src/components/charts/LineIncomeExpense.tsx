"use client";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend } from "recharts";

export interface LinePoint { date: string; income: number; expense: number }

export default function LineIncomeExpense({
  data,
  incomeLabel = "Income",
  expenseLabel = "Expense",
}: {
  data: LinePoint[];
  incomeLabel?: string;
  expenseLabel?: string;
}) {
  return (
    <div className="h-72 w-full rounded-2xl border border-white/10 bg-white/5 p-3">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="4 4" opacity={0.2} />
          <XAxis dataKey="date" tick={{ fill: "#a3a3a3", fontSize: 12 }} />
          <YAxis tick={{ fill: "#a3a3a3", fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="expense" name={expenseLabel} stroke="#ef4444" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="income"  name={incomeLabel}  stroke="#22c55e" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
