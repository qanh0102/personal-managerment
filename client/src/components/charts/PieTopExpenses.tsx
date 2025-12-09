"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#60a5fa", "#34d399", "#f472b6", "#f59e0b", "#ef4444"];

export interface TopExpenseItem {
  categoryName: string;
  total: number;
}

export default function PieTopExpenses({ data }: { data: TopExpenseItem[] }) {
  return (
    <div
      className="
        h-72 w-full rounded-2xl p-4
        bg-[#0f172a]/70 backdrop-blur-md
        border border-blue-900/40
        shadow-[0_0_25px_-8px_rgba(59,130,246,0.5)]
        hover:shadow-[0_0_35px_-6px_rgba(59,130,246,0.8)]
        transition-all duration-300
      "
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="categoryName"
            cx="50%"
            cy="50%"
            outerRadius={100}
            // ✨ ghi rõ kiểu để khỏi gạch đỏ
            label={(entry: any) => {
              const { name, percent } = entry;
              return `${name} (${(percent * 100).toFixed(0)}%)`;
            }}
          >
            {data.map((_, i) => (
              <Cell
                key={i}
                fill={COLORS[i % COLORS.length]}
                className="
                  transition-all
                  hover:opacity-90
                  hover:brightness-125
                "
              />
            ))}
          </Pie>

          <Tooltip
            contentStyle={{
              background: "rgba(15,23,42,0.9)",
              border: "1px solid rgba(59,130,246,0.5)",
              borderRadius: "10px",
              color: "#e2e8f0",
              backdropFilter: "blur(6px)",
            }}
          />

          <Legend
            wrapperStyle={{
              paddingTop: "10px",
              color: "#cbd5e1",
              textShadow: "0 0 6px rgba(59,130,246,0.5)",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
