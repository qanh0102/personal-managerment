"use client";
import { useEffect, useMemo, useState } from "react";
import Protected from "@/components/Protected";
import dayjs from "dayjs";
import LineIncomeExpense, { LinePoint } from "@/components/charts/LineIncomeExpense";
import PieTopExpenses from "@/components/charts/PieTopExpenses";
import { getSummary, getFlow, getExpenseByCategory } from "@/lib/reports";
import { useI18n } from "@/contexts/LanguageContext";
import MonthPicker from "@/components/MonthPicker";

export default function DashboardPage() {
  const { t } = useI18n();

  const [month, setMonth] = useState(dayjs().format("YYYY-MM"));
  const [loading, setLoading] = useState(true);

  const [totals, setTotals] = useState({ income: 0, expense: 0 });
  const [balance, setBalance] = useState(0);
  const [topExpenses, setTopExpenses] = useState<{ categoryName: string; total: number }[]>([]);
  const [series, setSeries] = useState<{ incomeSeries: { date: string; total: number }[]; expenseSeries: { date: string; total: number }[] }>({
    incomeSeries: [], expenseSeries: []
  });

  // from/to theo tháng
  const from = useMemo(() => dayjs(month + "-01").format("YYYY-MM-DD"), [month]);
  const to   = useMemo(() => dayjs(month + "-01").endOf("month").format("YYYY-MM-DD"), [month]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    (async () => {
      try {
        // Gọi song song
        const [s, f, byCat] = await Promise.all([
          getSummary(month),
          getFlow({ from, to, granularity: "day" }),
          getExpenseByCategory(month),
        ]);
        if (!mounted) return;
        setTotals(s.totals);
        setBalance(s.balance);
        setTopExpenses(byCat.map(x => ({ categoryName: x.categoryName, total: x.total })));
        setSeries(f);
      } catch (e) {
        console.error(e);
      } finally {
        mounted && setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [month, from, to]);

  // Gộp incomeSeries & expenseSeries theo date để vẽ line song song
  const merged: LinePoint[] = useMemo(() => {
    const map = new Map<string, LinePoint>();
    series.incomeSeries.forEach(i => map.set(i.date, { date: i.date, income: i.total, expense: 0 }));
    series.expenseSeries.forEach(e => {
      const cur = map.get(e.date) || { date: e.date, income: 0, expense: 0 };
      cur.expense = e.total;
      map.set(e.date, cur);
    });
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [series]);

  return (
    <Protected>
      <div className="space-y-6">
        {/* Header + chọn tháng */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t("overviewMonth")}</h2>
          <MonthPicker value={month} onChange={setMonth} />
        </div>

        {/* 3 KPI */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-gray-400">{t("totalIncome")}</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-400">
              {loading ? "..." : totals.income.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-gray-400">{t("totalExpense")}</p>
            <p className="mt-1 text-2xl font-semibold text-rose-400">
              {loading ? "..." : totals.expense.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-gray-400">{t("balance")}</p>
            <p className={`mt-1 text-2xl font-semibold ${balance >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              {loading ? "..." : balance.toLocaleString()}
            </p>
          </div>
        </div>

        {/* 2 charts */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <LineIncomeExpense data={merged} />
          <PieTopExpenses data={topExpenses} />
        </div>
      </div>
    </Protected>
  );
}
