"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Budget,
  BudgetUpsert,
  BudgetPeriod,
  createBudget,
  updateBudget,
} from "@/lib/budgets";
import { createCategory, listCategories } from "@/lib/categories";
import toast from "react-hot-toast";
import MonthPicker from "@/components/MonthPicker";

type Props = {
  open: boolean;
  initial?: Budget | null;
  onClose: () => void;
  onSaved: () => void;
};

type Cat = { _id: string; name: string };

export default function BudgetForm({ open, initial, onClose, onSaved }: Props) {
  const [cats, setCats] = useState<Cat[]>([]);
  const [categoryInput, setCategoryInput] = useState("");
  const [selectedCatId, setSelectedCatId] = useState<string>("");

  const [limitAmount, setLimitAmount] = useState<number>(0);
  const [period, setPeriod] = useState<BudgetPeriod>("monthly");
  const [startMonth, setStartMonth] = useState<string>(
    new Date().toISOString().slice(0, 7)
  );

  const [showSuggest, setShowSuggest] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Load danh mục Chi
  useEffect(() => {
    if (!open) return;
    (async () => {
      const data = await listCategories({ type: "expense", limit: 200 } as any);
      setCats((data || []).map((c: any) => ({ _id: c._id, name: c.name })));
    })();
  }, [open]);

  // Prefill khi mở/sửa
  useEffect(() => {
    if (!open) return;
    if (initial) {
      const cat = initial.categoryId as any;
      if (cat && typeof cat === "object") {
        setSelectedCatId(cat._id);
        setCategoryInput(cat.name || "");
      } else {
        setSelectedCatId(String(initial.categoryId));
        setCategoryInput(initial.categoryName || "");
      }
      setLimitAmount(Number(initial.limitAmount || 0));
      setPeriod(initial.period || "monthly");
      setStartMonth(initial.startMonth);
    } else {
      setSelectedCatId("");
      setCategoryInput("");
      setLimitAmount(0);
      setPeriod("monthly");
      setStartMonth(new Date().toISOString().slice(0, 7));
    }
  }, [open, initial]);

  // Gợi ý danh mục
  const suggestions = useMemo(() => {
    const q = categoryInput.trim().toLowerCase();
    if (!q) return cats.slice(0, 8);
    return cats.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 8);
  }, [cats, categoryInput]);

  const pickSuggestion = (c: Cat) => {
    setCategoryInput(c.name);
    setSelectedCatId(c._id);
    setShowSuggest(false);
  };

  // Submit
  async function submit(e: React.FormEvent) {
    e.preventDefault();

    let finalCategoryId = selectedCatId;
    if (!finalCategoryId && categoryInput.trim()) {
      const existed = cats.find(
        (c) => c.name.trim().toLowerCase() === categoryInput.trim().toLowerCase()
      );
      if (existed) {
        finalCategoryId = existed._id;
      } else {
        const created = await createCategory({
          name: categoryInput.trim(),
          type: "expense",
        });
        finalCategoryId = created._id;
        setCats((prev) => [{ _id: created._id, name: created.name }, ...prev]);
      }
    }

    if (!finalCategoryId) {
      toast.error("Vui lòng nhập hoặc chọn danh mục");
      inputRef.current?.focus();
      return;
    }

    const payload: BudgetUpsert = {
      categoryId: finalCategoryId,
      limitAmount: Number(limitAmount || 0),
      period,
      startMonth,
    };

    try {
      if (initial?._id) {
        await updateBudget(initial._id, payload);
        toast.success("Đã cập nhật ngân sách");
      } else {
        await createBudget(payload);
        toast.success("Đã thêm ngân sách");
      }
      onSaved();
      onClose();
    } catch (e) {
      console.error(e);
      toast.error("Lưu ngân sách thất bại");
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {initial ? "Sửa ngân sách" : "Thêm ngân sách"}
          </h3>
          <button
            className="rounded px-3 py-1 text-sm text-gray-300 hover:bg-white/10"
            onClick={onClose}
            aria-label="Đóng"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={submit} className="space-y-4">
          {/* Danh mục (Chi) */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-sm">Danh mục (Chi)</label>
              <span className="text-xs text-gray-400">
                Có thể gõ để tìm / tạo mới
              </span>
            </div>
            <div className="relative">
              <input
                ref={inputRef}
                className="w-full rounded-lg border border-white/10 bg-gray-800 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Nhập hoặc chọn danh mục…"
                value={categoryInput}
                onChange={(e) => {
                  setCategoryInput(e.target.value);
                  setSelectedCatId("");
                }}
                onFocus={() => setShowSuggest(true)}
                onBlur={() => setTimeout(() => setShowSuggest(false), 120)}
                required
                aria-autocomplete="list"
                aria-expanded={showSuggest}
              />
              {showSuggest && suggestions.length > 0 && (
                <div className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-white/10 bg-gray-800/95 shadow-lg">
                  {suggestions.map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      onMouseDown={(ev) => ev.preventDefault()}
                      onClick={() => pickSuggestion(s)}
                      className="block w-full px-3 py-2 text-left text-gray-100 hover:bg-white/10"
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Hạn mức */}
          <div>
            <label className="mb-1 block text-sm">Hạn mức</label>
            <input
              type="number"
              min={0}
              className="w-full rounded-lg border border-white/10 bg-gray-800 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-indigo-500"
              value={limitAmount}
              onChange={(e) => setLimitAmount(Number(e.target.value))}
              required
            />
            <p className="mt-1 text-xs text-gray-400">
              Nhập số tiền tối đa chi cho kỳ tương ứng.
            </p>
          </div>

          {/* Kỳ + Tháng áp dụng */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm">Kỳ</label>
              <select
                className="w-full rounded-lg border border-white/10 bg-gray-800 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-indigo-500"
                value={period}
                onChange={(e) => setPeriod(e.target.value as BudgetPeriod)}
              >
                <option value="weekly">Hàng tuần</option>
                <option value="monthly">Hàng tháng</option>
                <option value="yearly">Hàng năm</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm">Tháng áp dụng</label>
              {/* Đồng bộ UI với các trang khác */}
              <MonthPicker value={startMonth} onChange={setStartMonth} />
            </div>
          </div>

          {/* Actions */}
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 px-4 py-2 text-gray-200 hover:bg-white/10"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500"
            >
              {initial ? "Lưu thay đổi" : "Lưu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
