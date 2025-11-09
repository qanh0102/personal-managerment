"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { listBudgets, deleteBudget, Budget, BudgetPeriod } from "@/lib/budgets";
import { listCategories } from "@/lib/categories";
import BudgetForm from "@/components/budgets/BudgetForm";
import MonthPicker from "@/components/MonthPicker";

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    <div className="space-y-4">
      {/* Header + Filter + Add */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h2 className="text-lg font-semibold">Ngân sách</h2>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">Lọc:</span>

          {/* Dùng MonthPicker để đồng bộ giao diện dark */}
          <MonthPicker value={month} onChange={setMonth} />

          <button
            onClick={openCreate}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500"
          >
            Thêm ngân sách
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/10 bg-white/5">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400">
              <th className="p-3">Danh mục</th>
              <th className="p-3">Hạn mức</th>
              <th className="p-3">Kỳ</th>
              <th className="p-3">Tháng áp dụng</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="p-3" colSpan={5}>
                  Loading…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td className="p-3" colSpan={5}>
                  Chưa có dữ liệu
                </td>
              </tr>
            ) : (
              rows.map((b) => (
                <tr key={b._id} className="border-t border-white/10">
                  <td className="p-3">{getCategoryName(b)}</td>
                  <td className="p-3 font-medium">
                    {Number(b.limitAmount || 0).toLocaleString()}
                  </td>
                  <td className="p-3">{periodLabel(b.period)}</td>
                  <td className="p-3">{b.startMonth}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => openEdit(b)}
                      className="mr-2 rounded bg-indigo-600 px-2 py-1 text-white hover:bg-indigo-500"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(b)}
                      className="rounded bg-red-600 px-2 py-1 text-white hover:bg-red-500"
                    >
                      Xoá
                    </button>
                  </td>
                </tr>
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
    </div>
  );
}
