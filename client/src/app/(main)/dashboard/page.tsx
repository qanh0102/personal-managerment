"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Protected from "@/components/Protected";
import dayjs from "dayjs";
import LineIncomeExpense, { LinePoint } from "@/components/charts/LineIncomeExpense";
import PieTopExpenses from "@/components/charts/PieTopExpenses";
import { getSummary, getFlow, getExpenseByCategory } from "@/lib/reports";
import MonthPicker from "@/components/MonthPicker";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const [month, setMonth] = useState(dayjs().format("YYYY-MM"));
  const [loading, setLoading] = useState(true);
  const [totals, setTotals] = useState({ income: 0, expense: 0 });
  const [balance, setBalance] = useState(0);
  const [topExpenses, setTopExpenses] = useState<{ categoryName: string; total: number }[]>([]);
  const [series, setSeries] = useState<{
    incomeSeries: { date: string; total: number }[];
    expenseSeries: { date: string; total: number }[];
  }>({ incomeSeries: [], expenseSeries: [] });

  const reportRef = useRef<HTMLDivElement>(null);

  const from = useMemo(() => dayjs(month + "-01").format("YYYY-MM-DD"), [month]);
  const to = useMemo(() => dayjs(month + "-01").endOf("month").format("YYYY-MM-DD"), [month]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    (async () => {
      try {
        const [s, f, byCat] = await Promise.all([
          getSummary(month),
          getFlow({ from, to, granularity: "day" }),
          getExpenseByCategory(month),
        ]);

        if (!mounted) return;

        setTotals(s.totals);
        setBalance(s.balance);
        setTopExpenses(
          (byCat.data || []).map((x) => ({
            categoryName: x.categoryName || x.name || "-",
            total: x.total ?? 0,
          }))
        );

        setSeries(f);
      } catch (e) {
        console.error(e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [month, from, to]);

  const merged: LinePoint[] = useMemo(() => {
    const map = new Map<string, { date: string; income: number; expense: number }>();

    for (const p of series.incomeSeries) {
      const cur = map.get(p.date) || { date: p.date, income: 0, expense: 0 };
      cur.income = p.total;
      map.set(p.date, cur);
    }

    for (const p of series.expenseSeries) {
      const cur = map.get(p.date) || { date: p.date, income: 0, expense: 0 };
      cur.expense = p.total;
      map.set(p.date, cur);
    }

    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [series]);

  function handlePrint() {
    const el = document.getElementById("printable-area");
    if (el) el.scrollIntoView({ block: "start" });
    setTimeout(() => window.print(), 300);
  }

  return (
    <Protected>
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="space-y-8"
      >
        {/* HEADER */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between no-print">
          <h2 className="text-2xl font-semibold text-blue-400 tracking-wide 
                         drop-shadow-[0_0_12px_rgba(59,130,246,0.6)]">
            📊 Báo cáo tổng quan
          </h2>

          <div className="flex items-center gap-3">
            <MonthPicker value={month} onChange={setMonth} />

            <button
              onClick={handlePrint}
              className="
                rounded-lg bg-blue-600 px-4 py-2 text-white 
                hover:bg-blue-700 
                shadow-[0_0_20px_-5px_rgba(59,130,246,0.6)]
                hover:shadow-[0_0_28px_-4px_rgba(59,130,246,0.8)]
                transition-all duration-200
              "
            >
              In / PDF
            </button>
          </div>
        </div>

        {/* PRINT ZONE */}
        <div
          id="printable-area"
          ref={reportRef}
          className="space-y-8 print:space-y-4 print:bg-white print:text-black"
        >
          {/* KPI CARDS */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              { label: "Tổng Thu", value: totals.income, color: "text-emerald-400" },
              { label: "Tổng Chi", value: totals.expense, color: "text-rose-400" },
              {
                label: "Số Dư",
                value: balance,
                color: balance >= 0 ? "text-emerald-400" : "text-rose-400",
              },
            ].map((kpi, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="
                  rounded-2xl border border-blue-900/40 
                  bg-[#0f172a]/70 backdrop-blur-md p-5
                  shadow-[0_0_30px_-10px_rgba(59,130,246,0.4)]
                  hover:shadow-[0_0_40px_-8px_rgba(59,130,246,0.55)]
                  transition-all
                  print:border-gray-300 print:bg-white
                "
              >
                <p className="text-sm text-gray-400 print:text-gray-600">{kpi.label}</p>
                <p className={`mt-2 text-3xl font-semibold ${kpi.color} print:text-black`}>
                  {loading ? "..." : kpi.value.toLocaleString()}
                </p>
              </motion.div>
            ))}
          </div>

          {/* CHARTS */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* LINE CHART */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="
                rounded-2xl border border-blue-900/40 
                bg-[#1e293b]/60 backdrop-blur-sm p-5
                shadow-[0_0_25px_-8px_rgba(59,130,246,0.35)]
                print:border-gray-300 print:bg-white
              "
            >
              <h3 className="mb-3 text-base font-semibold text-blue-400 print:text-black">
                📈 Thu / Chi theo ngày
              </h3>
              <LineIncomeExpense data={merged} />
            </motion.div>

            {/* PIE CHART */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="
                rounded-2xl border border-blue-900/40 
                bg-[#1e293b]/60 backdrop-blur-sm p-5
                shadow-[0_0_25px_-8px_rgba(59,130,246,0.35)]
                print:border-gray-300 print:bg-white
              "
            >
              <h3 className="mb-3 text-base font-semibold text-blue-400 print:text-black">
                🥧 Chi tiêu theo danh mục
              </h3>
              <PieTopExpenses data={topExpenses} />
            </motion.div>
          </div>

          {/* DAILY DETAIL */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="
              rounded-2xl border border-blue-900/40 
              bg-[#1e293b]/60 backdrop-blur-sm p-5
              shadow-[0_0_25px_-8px_rgba(59,130,246,0.35)]
              print:border-gray-300 print:bg-white
            "
          >
            <h3 className="mb-3 text-base font-semibold text-gray-200 print:text-black">
              📅 Thu / Chi theo ngày
            </h3>

            <div className="overflow-auto print:overflow-visible">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400 print:text-gray-700">
                    <th className="p-2">Ngày</th>
                    <th className="p-2">Thu</th>
                    <th className="p-2">Chi</th>
                  </tr>
                </thead>

                <tbody>
                  {merged.map((d) => (
                    <tr
                      key={d.date}
                      className="border-t border-blue-900/40 print:border-gray-300"
                    >
                      <td className="p-2">{dayjs(d.date).format("DD/MM")}</td>
                      <td className="p-2 text-emerald-400 print:text-emerald-700">
                        {d.income.toLocaleString()}
                      </td>
                      <td className="p-2 text-rose-400 print:text-rose-700">
                        {d.expense.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* TOP EXPENSES */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="
              rounded-2xl border border-blue-900/40 
              bg-[#1e293b]/60 backdrop-blur-sm p-5
              shadow-[0_0_25px_-8px_rgba(59,130,246,0.35)]
              print:border-gray-300 print:bg-white
            "
          >
            <h3 className="mb-3 text-base font-semibold text-gray-200 print:text-black">
              💸 Top chi tiêu
            </h3>

            <ul className="space-y-2 text-sm">
              {topExpenses.slice(0, 5).map((x, i) => (
                <li
                  key={i}
                  className="
                    flex justify-between border-b border-blue-900/40 
                    py-1 text-gray-300 
                    print:border-gray-300 print:text-black
                  "
                >
                  <span>{x.categoryName}</span>
                  <span className="text-rose-400 print:text-rose-700">
                    {x.total.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </motion.div>
    </Protected>
  );
}
