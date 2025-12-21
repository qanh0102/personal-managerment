"use client";

import type { BudgetUsage, BudgetUsageLevel } from "@/lib/reports";

function rowBg(level: BudgetUsageLevel) {
  if (level === "DANGER") return "bg-rose-500/10";
  if (level === "WARNING") return "bg-yellow-500/10";
  return "";
}

function percentColor(level: BudgetUsageLevel) {
  if (level === "DANGER") return "text-rose-400";
  if (level === "WARNING") return "text-yellow-400";
  return "text-emerald-400";
}

function badge(level: BudgetUsageLevel) {
  if (level === "DANGER") return "Nguy hiểm";
  if (level === "WARNING") return "Cảnh báo";
  return "An toàn";
}

function badgeClass(level: BudgetUsageLevel) {
  if (level === "DANGER") return "bg-rose-500/15 text-rose-300 border-rose-500/30";
  if (level === "WARNING") return "bg-yellow-500/15 text-yellow-300 border-yellow-500/30";
  return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
}

export default function BudgetUsageTable({
  data,
}: {
  data: BudgetUsage[];
}) {
  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-blue-900/40 bg-[#0f172a]/40 p-4">
        <p className="text-sm text-gray-400">
          Tháng này chưa có ngân sách nào. Vui lòng tạo ngân sách ở mục Budgets.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400">
              <th className="p-2">Danh mục</th>
              <th className="p-2">Ngân sách</th>
              <th className="p-2">Đã chi</th>
              <th className="p-2">% đã sử dụng</th>
              <th className="p-2">Mức</th>
            </tr>
          </thead>

          <tbody>
            {data.map((b) => (
              <tr
                key={b.budgetId}
                className={`border-t border-blue-900/40 ${rowBg(b.level)}`}
              >
                <td className="p-2 font-medium text-gray-200">{b.categoryName}</td>

                {/* 2 cột riêng: Ngân sách & Chi tiêu */}
                <td className="p-2 text-gray-200">{b.limitAmount.toLocaleString()}</td>
                <td className="p-2 text-gray-200">{b.spentAmount.toLocaleString()}</td>

                <td className={`p-2 font-semibold ${percentColor(b.level)}`}>
                  {b.usedPercent.toFixed(1)}%
                </td>

                <td className="p-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-1 text-xs ${badgeClass(
                      b.level
                    )}`}
                  >
                    {badge(b.level)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cảnh báo + lời khuyên */}
      <div className="space-y-2">
        {data
          .filter((x) => x.level !== "SAFE")
          .map((x) => (
            <div
              key={x.budgetId}
              className="rounded-xl border border-blue-900/40 bg-[#0f172a]/40 p-4"
            >
              <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                <p className="text-sm font-semibold text-gray-200">
                  {x.categoryName}: {x.message}
                </p>
                <p className={`text-sm font-semibold ${percentColor(x.level)}`}>
                  {x.usedPercent.toFixed(1)}%
                </p>
              </div>
              <p className="mt-1 text-sm text-gray-400">{x.advice}</p>
            </div>
          ))}
      </div>
    </div>
  );
}
