"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Protected from "@/components/Protected";
import dayjs from "dayjs";
import LineIncomeExpense, { LinePoint } from "@/components/charts/LineIncomeExpense";
import PieTopExpenses from "@/components/charts/PieTopExpenses";
import { getSummary, getFlow, getExpenseByCategory } from "@/lib/reports";
import MonthPicker from "@/components/MonthPicker";

export default function DashboardPage() {
  const [month, setMonth] = useState(dayjs().format("YYYY-MM"));
  const [loading, setLoading] = useState(true);

  const [totals, setTotals] = useState({ income: 0, expense: 0 });
  const [balance, setBalance] = useState(0);
  const [topExpenses, setTopExpenses] = useState<{ categoryName: string; total: number }[]>([]);
  const [series, setSeries] = useState<{
    incomeSeries: { date: string; total: number }[];
    expenseSeries: { date: string; total: number }[];
  }>({
    incomeSeries: [],
    expenseSeries: [],
  });

  // (tuỳ chọn) nếu muốn cuộn tới phần report khi in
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
    // đảm bảo ở đầu phần report trước khi in (tuỳ chọn)
    reportRef.current?.scrollIntoView({ block: "start" });
    window.print();
  }

  return (
    <Protected>
      {/* Thanh tiêu đề + chọn tháng + In */}
      <div className="mb-4 flex items-center justify-between no-print">
        <h2 className="text-lg font-semibold">Báo cáo tổng quan</h2>
        <div className="flex items-center gap-2">
          <MonthPicker value={month} onChange={setMonth} />
          <button
            onClick={handlePrint}
            className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            In / Lưu PDF
          </button>
        </div>
      </div>

      {/* Vùng báo cáo để in */}
      <div ref={reportRef} className="space-y-6 print:space-y-4 print:bg-white print:text-black print:p-0">
        {/* 3 KPI */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 print:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 print:border-gray-300 print:bg-white">
            <p className="text-sm text-gray-400 print:text-gray-700">Tổng Thu</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-400 print:text-emerald-600">
              {loading ? "..." : totals.income.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 print:border-gray-300 print:bg-white">
            <p className="text-sm text-gray-400 print:text-gray-700">Tổng Chi</p>
            <p className="mt-1 text-2xl font-semibold text-rose-400 print:text-rose-600">
              {loading ? "..." : totals.expense.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 print:border-gray-300 print:bg-white">
            <p className="text-sm text-gray-400 print:text-gray-700">Số dư</p>
            <p
              className={`mt-1 text-2xl font-semibold ${
                balance >= 0 ? "text-emerald-400 print:text-emerald-600" : "text-rose-400 print:text-rose-600"
              }`}
            >
              {loading ? "..." : balance.toLocaleString()}
            </p>
          </div>
        </div>

        {/* 2 charts */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 print:border-gray-300 print:bg-white">
            <LineIncomeExpense data={merged} />
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 print:border-gray-300 print:bg-white">
            <PieTopExpenses data={topExpenses} />
          </div>
        </div>

        {/* Chi tiết thu chi theo ngày */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 print:border-gray-300 print:bg-white">
          <h3 className="mb-3 text-base font-semibold print:mb-2">Chi tiết thu chi theo ngày</h3>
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
                  <tr key={d.date} className="border-t border-white/10 print:border-gray-300">
                    <td className="p-2">{dayjs(d.date).format("DD/MM")}</td>
                    <td className="p-2 text-emerald-400 print:text-emerald-700">{d.income.toLocaleString()}</td>
                    <td className="p-2 text-rose-400 print:text-rose-700">{d.expense.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top chi tiêu */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 print:border-gray-300 print:bg-white">
          <h3 className="mb-3 text-base font-semibold print:mb-2">Top chi tiêu</h3>
          <ul className="space-y-1 text-sm">
            {topExpenses.slice(0, 5).map((x, i) => (
              <li key={i} className="flex justify-between border-b border-white/10 py-1 print:border-gray-300">
                <span>{x.categoryName}</span>
                <span className="text-rose-400 print:text-rose-700">{x.total.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Protected>
  );
}
