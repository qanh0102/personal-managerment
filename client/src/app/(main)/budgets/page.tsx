"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { listBudgets, deleteBudget, Budget, BudgetPeriod } from "@/lib/budgets";
import { listCategories } from "@/lib/categories";
import BudgetForm from "@/components/budgets/BudgetForm";
import MonthPicker from "@/components/MonthPicker";
import { motion } from "framer-motion";

export default function BudgetsPage() {
  const [month, setMonth] = useState(dayjs().format("YYYY-MM"));
  const [rows, setRows] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [categoryMap, setCategoryMap] = useState<Record<string, string>>({});

  const query = useMemo(() => ({ month, page: 1, limit: 50 }), [month]);

  async function loadCats() {
    const cats = await listCategories({ type: "expense", limit: 200 } as any);
    const map: Record<string, string> = {};
    (cats || []).forEach((c: any) => (map[c._id] = c.name));
    setCategoryMap(map);
  }

  async function fetchList() {
    setLoading(true);
    try {
      const r = await listBudgets(query);
      setRows(r.data || []);
      await loadCats();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchList();
  }, [month]);

  function openCreate() {
    setEditing(null);
    setOpenForm(true);
  }

  function openEdit(b: Budget) {
    setEditing(b);
    setOpenForm(true);
  }

  async function handleDelete(b: Budget) {
    if (!confirm("Xoá ngân sách này?")) return;
    await deleteBudget(b._id);
    toast.success("Đã xoá");
    fetchList();
  }

  const getCategoryName = (b: Budget) => {
    if (b.categoryName) return b.categoryName;
    const cat = b.categoryId as any;
    if (cat && typeof cat === "object" && "name" in cat) return cat.name || "-";
    return categoryMap[String(b.categoryId)] || "-";
  };

  const periodLabel = (p: BudgetPeriod) =>
    p === "weekly" ? "Hàng tuần" : p === "yearly" ? "Hàng năm" : "Hàng tháng";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h2 className="text-xl font-semibold text-blue-400 tracking-wide 
                       drop-shadow-[0_0_12px_rgba(59,130,246,0.6)]">
          💰 Quản lý ngân sách
        </h2>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-300">Tháng:</span>
          <MonthPicker value={month} onChange={setMonth} />

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={openCreate}
            className="
              rounded-lg bg-blue-600 px-4 py-2 text-white font-medium
              shadow-[0_0_20px_-5px_rgba(59,130,246,0.6)]
              hover:bg-blue-700
              hover:shadow-[0_0_28px_-4px_rgba(59,130,246,0.8)]
              transition-all duration-200
            "
          >
            + Thêm ngân sách
          </motion.button>
        </div>
      </div>

      {/* Table container */}
      <div
        className="
          overflow-hidden rounded-2xl 
          border border-blue-900/40 
          bg-[#0f172a]/70 backdrop-blur-md
          shadow-[0_0_30px_-10px_rgba(59,130,246,0.35)]
          transition-all duration-300
        "
      >
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 bg-[#1e293b]/70 border-b border-blue-900/40">
              <th className="p-3 font-medium">Danh mục</th>
              <th className="p-3 font-medium">Hạn mức</th>
              <th className="p-3 font-medium">Kỳ</th>
              <th className="p-3 font-medium">Tháng áp dụng</th>
              <th className="p-3"></th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="p-4 text-center text-gray-400">
                  Đang tải dữ liệu…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-4 text-center text-gray-500 italic">
                  Chưa có dữ liệu ngân sách
                </td>
              </tr>
            ) : (
              rows.map((b, i) => (
                <motion.tr
                  key={b._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="
                    border-t border-blue-900/40
                    hover:bg-blue-900/20
                    transition-colors cursor-pointer
                  "
                >
                  <td className="p-3 text-gray-200">{getCategoryName(b)}</td>
                  <td className="p-3 font-semibold text-blue-400">
                    {Number(b.limitAmount || 0).toLocaleString()} đ
                  </td>
                  <td className="p-3 text-gray-300">{periodLabel(b.period)}</td>
                  <td className="p-3 text-gray-300">{b.startMonth}</td>

                  <td className="p-3 text-right">
                    <button
                      onClick={() => openEdit(b)}
                      className="
                        mr-2 rounded bg-blue-600 px-3 py-1 text-white 
                        hover:bg-blue-700 transition-all 
                        hover:shadow-[0_0_15px_rgba(59,130,246,0.6)]
                      "
                    >
                      Sửa
                    </button>

                    <button
                      onClick={() => handleDelete(b)}
                      className="
                        rounded bg-red-600 px-3 py-1 text-white 
                        hover:bg-red-700 transition-all
                        hover:shadow-[0_0_15px_rgba(239,68,68,0.6)]
                      "
                    >
                      Xoá
                    </button>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <BudgetForm
        open={openForm}
        initial={editing}
        onClose={() => setOpenForm(false)}
        onSaved={fetchList}
      />
    </motion.div>
  );
}
