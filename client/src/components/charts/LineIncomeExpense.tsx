"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";

export interface LinePoint {
  date: string;
  income: number;
  expense: number;
}

export default function LineIncomeExpense({
  data,
  incomeLabel = "Thu",
  expenseLabel = "Chi",
}: {
  data: LinePoint[];
  incomeLabel?: string;
  expenseLabel?: string;
}) {
  return (
    <div className="h-72 w-full rounded-2xl border border-blue-900/40 bg-[#0b1120]/60 p-4 shadow-[0_0_25px_-8px_rgba(59,130,246,0.6)] backdrop-blur-md">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>

          {/* 🌈 GRADIENT GLOW – FIXED (KHÔNG IMPORT defs NỮA)*/}
          <defs>
            <linearGradient id="incomeGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#22c55e" stopOpacity={0.1} />
            </linearGradient>

            <linearGradient id="expenseGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0.1} />
            </linearGradient>

            {/* 🔥 Glow filter animation */}
            <filter id="glow">
              <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 🔹 Grid neon */}
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />

          {/* 🔹 X Axis */}
          <XAxis
            dataKey="date"
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            tickMargin={8}
          />

          {/* 🔹 Y Axis */}
          <YAxis
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            tickMargin={6}
            width={60}
          />

          {/* ⭐ Tooltip Glow Cyber */}
          <Tooltip
            contentStyle={{
              background: "rgba(15,23,42,0.85)",
              border: "1px solid rgba(59,130,246,0.5)",
              borderRadius: "10px",
              backdropFilter: "blur(6px)",
              color: "#e2e8f0",
            }}
            labelStyle={{ color: "#38bdf8", fontWeight: "bold" }}
            formatter={(value: any) =>
              new Intl.NumberFormat("vi-VN").format(value)
            }
          />

          {/* ⭐ Legend Cyber */}
          <Legend
            wrapperStyle={{
              paddingTop: 10,
              color: "#cbd5e1",
            }}
          />

          {/* 🔥 Chi – glow đỏ */}
          <Line
            type="monotone"
            dataKey="expense"
            name={expenseLabel}
            stroke="url(#expenseGlow)"
            strokeWidth={3}
            filter="url(#glow)"
            dot={{
              r: 3,
              fill: "#ef4444",
              strokeWidth: 1,
              className: "transition-transform hover:scale-125",
            }}
            activeDot={{
              r: 7,
              stroke: "#ef4444",
              strokeWidth: 2,
              fill: "#ef4444",
            }}
          />

          {/* 🔥 Thu – glow xanh lá */}
          <Line
            type="monotone"
            dataKey="income"
            name={incomeLabel}
            stroke="url(#incomeGlow)"
            strokeWidth={3}
            filter="url(#glow)"
            dot={{
              r: 3,
              fill: "#22c55e",
              strokeWidth: 1,
              className: "transition-transform hover:scale-125",
            }}
            activeDot={{
              r: 7,
              stroke: "#22c55e",
              strokeWidth: 2,
              fill: "#22c55e",
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
