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
import { motion, AnimatePresence } from "framer-motion";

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

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  /** ESC đóng form */
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  /** Load danh mục Chi */
  useEffect(() => {
    if (!open) return;
    (async () => {
      const data = await listCategories({ type: "expense", limit: 200 } as any);
      setCats((data || []).map((c: any) => ({ _id: c._id, name: c.name })));
    })();
  }, [open]);

  /** Prefill */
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

  /** Gợi ý danh mục */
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

  const prettyLimit = useMemo(
    () => (limitAmount > 0 ? limitAmount.toLocaleString() : "0"),
    [limitAmount]
  );

  /** Submit */
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;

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

    if (limitAmount <= 0) {
      toast.error("Hạn mức phải lớn hơn 0");
      return;
    }

    const payload: BudgetUpsert = {
      categoryId: finalCategoryId,
      limitAmount: Number(limitAmount || 0),
      period,
      startMonth,
    };

    try {
      setSaving(true);
      if (initial?._id) {
        await updateBudget(initial._id, payload);
        toast.success("Đã cập nhật ngân sách");
      } else {
        await createBudget(payload);
        toast.success("Đã thêm ngân sách");
      }
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        setSaving(false);
        onSaved();
        onClose();
      }, 450);
    } catch (e) {
      console.error(e);
      toast.error("Lưu ngân sách thất bại");
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full max-w-xl rounded-2xl border bg-[#0b1220]/95 p-5 shadow-2xl"
            initial={{ scale: 0.9, opacity: 0, y: 10 }}
            animate={{
              scale: saved ? 0.97 : 1,
              opacity: 1,
              y: 0,
              borderColor: saved ? "#22c55e" : "rgba(59,130,246,0.45)",
              boxShadow: saved
                ? "0 0 28px rgba(34,197,94,0.6)"
                : "0 0 26px rgba(59,130,246,0.35)",
            }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* Header */}
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-blue-400">
                {initial ? "Sửa ngân sách" : "Thêm ngân sách"}
              </h3>
              <button
                className="rounded px-3 py-1 text-sm text-gray-300 hover:bg-white/10"
                onClick={onClose}
                disabled={saving}
                aria-label="Đóng"
              >
                ✕
              </button>
            </div>

            {/* Preview */}
            <div className="mb-4 rounded-xl border border-blue-900/40 bg-blue-900/10 p-3">
              <div className="text-xs text-blue-300">
                Hạn mức áp dụng ({period === "weekly"
                  ? "Tuần"
                  : period === "yearly"
                  ? "Năm"
                  : "Tháng"}{" "}
                {startMonth})
              </div>
              <div className="mt-1 text-xl font-semibold text-blue-200">
                {prettyLimit} đ
              </div>
            </div>

            {/* Form */}
            <form onSubmit={submit} className="space-y-4">
              {/* Danh mục */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-sm text-gray-300">Danh mục (Chi)</label>
                  <span className="text-xs text-gray-500">
                    Gõ để tìm hoặc tạo mới
                  </span>
                </div>
                <div className="relative">
                  <input
                    ref={inputRef}
                    className="w-full rounded-lg border border-blue-900/40 bg-[#0f172a]/80 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="Nhập hoặc chọn danh mục…"
                    value={categoryInput}
                    onChange={(e) => {
                      setCategoryInput(e.target.value);
                      setSelectedCatId("");
                    }}
                    onFocus={() => setShowSuggest(true)}
                    onBlur={() => setTimeout(() => setShowSuggest(false), 120)}
                    required
                    disabled={saving}
                  />
                  {showSuggest && suggestions.length > 0 && (
                    <div className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-blue-900/40 bg-[#0b1220]/95 shadow-lg">
                      {suggestions.map((s) => (
                        <button
                          key={s._id}
                          type="button"
                          onMouseDown={(ev) => ev.preventDefault()}
                          onClick={() => pickSuggestion(s)}
                          className={`block w-full px-3 py-2 text-left text-gray-100 hover:bg-blue-600/30 ${
                            s._id === selectedCatId ? "bg-blue-700/40" : ""
                          }`}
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
                <label className="mb-1 block text-sm text-gray-300">
                  Hạn mức chi tiêu
                </label>
                <input
                  type="number"
                  min={0}
                  className="w-full rounded-lg border border-blue-900/40 bg-[#0f172a]/80 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600"
                  value={limitAmount}
                  onChange={(e) => setLimitAmount(Number(e.target.value))}
                  required
                  disabled={saving}
                />
                {limitAmount === 0 && (
                  <p className="mt-1 text-xs text-amber-400">
                    ⚠ Hạn mức bằng 0 sẽ không có ý nghĩa theo dõi.
                  </p>
                )}
              </div>

              {/* Kỳ + Tháng */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm text-gray-300">Kỳ</label>
                  <select
                    className="w-full rounded-lg border border-blue-900/40 bg-[#0f172a]/80 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600"
                    value={period}
                    onChange={(e) => setPeriod(e.target.value as BudgetPeriod)}
                    disabled={saving}
                  >
                    <option value="weekly">Hàng tuần</option>
                    <option value="monthly">Hàng tháng</option>
                    <option value="yearly">Hàng năm</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-300">
                    Tháng áp dụng
                  </label>
                  <MonthPicker value={startMonth} onChange={setStartMonth} />
                </div>
              </div>

              {/* Actions */}
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-blue-900/40 px-4 py-2 text-gray-200 hover:bg-blue-900/30 transition disabled:opacity-60"
                  disabled={saving}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 transition disabled:opacity-60"
                  disabled={saving}
                >
                  {saving
                    ? initial
                      ? "Đang lưu..."
                      : "Đang tạo..."
                    : initial
                    ? "Lưu thay đổi"
                    : "Lưu"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
