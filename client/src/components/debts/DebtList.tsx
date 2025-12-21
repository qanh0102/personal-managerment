"use client";

import { useEffect, useState } from "react";
import { listDebts, deleteDebt } from "@/lib/debts";
import type { Debt } from "@/lib/debts";

function monthsBetween(startDate: string) {
  const start = new Date(startDate);
  const now = new Date();

  let months =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());

  if (now.getDate() < start.getDate()) {
    months -= 1;
  }

  return Math.max(0, months);
}

type FilterStatus = "all" | "active" | "completed";

export default function DebtList({ reloadKey }: { reloadKey: number }) {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterStatus>("all");

  const load = async () => {
    setLoading(true);
    try {
      const data = await listDebts();
      setDebts(data);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [reloadKey]);

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa khoản vay này?")) return;
    try {
      await deleteDebt(id);
      load();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <p>Đang tải...</p>;
  if (debts.length === 0)
    return <p className="text-gray-500">Chưa có khoản vay nào</p>;

  // ===== LỌC THEO TRẠNG THÁI =====
  const filteredDebts = debts.filter((d) => {
    const paidMonths = Math.min(d.months, monthsBetween(d.startDate));
    const progress = Math.round((paidMonths / d.months) * 100);
    const isCompleted = progress >= 100;

    if (filter === "active") return !isCompleted;
    if (filter === "completed") return isCompleted;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* FILTER */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1 rounded text-sm ${
            filter === "all"
              ? "bg-blue-600 text-white"
              : "bg-gray-700 text-gray-300"
          }`}
        >
          Tất cả
        </button>
        <button
          onClick={() => setFilter("active")}
          className={`px-3 py-1 rounded text-sm ${
            filter === "active"
              ? "bg-blue-600 text-white"
              : "bg-gray-700 text-gray-300"
          }`}
        >
          Đang trả
        </button>
        <button
          onClick={() => setFilter("completed")}
          className={`px-3 py-1 rounded text-sm ${
            filter === "completed"
              ? "bg-blue-600 text-white"
              : "bg-gray-700 text-gray-300"
          }`}
        >
          Đã hoàn tất
        </button>
      </div>

      {filteredDebts.length === 0 && (
        <p className="text-gray-500 text-sm">Không có khoản vay phù hợp</p>
      )}

      {filteredDebts.map((d) => {
        const paidMonths = Math.min(
          d.months,
          monthsBetween(d.startDate)
        );

        const progress = Math.round((paidMonths / d.months) * 100);
        const isCompleted = progress >= 100;

        const remainingAmount = Math.round(
          d.totalAmount * (1 - paidMonths / d.months)
        );

        return (
          <div
            key={d._id}
            className="border border-gray-700 rounded-lg p-4 bg-neutral-900 space-y-3"
          >
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{d.title}</span>

                  {/* Badge loại */}
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full
                      ${
                        d.type === "loan"
                          ? "bg-purple-600/20 text-purple-400"
                          : "bg-indigo-600/20 text-indigo-400"
                      }`}
                  >
                    {d.type === "loan" ? "Vay nợ" : "Trả góp"}
                  </span>

                  {/* Badge trạng thái */}
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full
                      ${
                        isCompleted
                          ? "bg-emerald-600/20 text-emerald-400"
                          : "bg-green-600/20 text-green-400"
                      }`}
                  >
                    {isCompleted ? "Đã hoàn tất" : "Đang trả"}
                  </span>
                </div>

                <div className="text-sm text-gray-400 mt-1">
                  Tổng: {d.totalAmount.toLocaleString()} đ • {d.months} tháng
                </div>
              </div>

              {/* Không cho xóa khi đã hoàn tất */}
              {!isCompleted && (
                <button
                  onClick={() => handleDelete(d._id)}
                  className="text-red-500 hover:text-red-400 text-sm"
                >
                  Xóa
                </button>
              )}
            </div>

            {/* Progress */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-gray-400">
                <span>
                  Đã trả: {paidMonths}/{d.months} tháng
                </span>
                <span>{progress}%</span>
              </div>

              <div className="w-full h-2 bg-gray-700 rounded">
                <div
                  className={`h-2 rounded ${
                    isCompleted ? "bg-emerald-500" : "bg-blue-500"
                  }`}
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
            </div>

            {/* Remaining */}
            {!isCompleted && (
              <div className="text-sm text-gray-300">
                💰 Nợ còn lại:{" "}
                <span className="font-semibold text-red-400">
                  {remainingAmount.toLocaleString()} đ
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
