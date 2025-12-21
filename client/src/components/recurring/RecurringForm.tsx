"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { motion } from "framer-motion";

import { listCategories, Category, CategoryKind } from "@/lib/categories";
import { Recurring, RecurringUpsert, Frequency } from "@/lib/recurring";

type Props = {
  initial?: Recurring | null;
  onSubmit: (payload: RecurringUpsert) => Promise<void> | void;
  onCancel: () => void;
};

// format YYYY-MM-DD
function fmtDate(v: string | undefined) {
  if (!v) return undefined;
  return dayjs(v).format("YYYY-MM-DD");
}

function freqLabel(f: Frequency) {
  switch (f) {
    case "daily":
      return "Hàng ngày";
    case "weekly":
      return "Hàng tuần";
    case "monthly":
      return "Hàng tháng";
    case "yearly":
      return "Hàng năm";
    default:
      return "";
  }
}

export default function RecurringForm({ initial, onSubmit, onCancel }: Props) {
  const [cats, setCats] = useState<Category[]>([]);
  const [type, setType] = useState<CategoryKind>(
    (initial?.type as CategoryKind) ?? "expense"
  );

  const [categoryId, setCategoryId] = useState<string>(() => {
    const raw = initial?.categoryId as any;
    if (!raw) return "";
    if (typeof raw === "string") return raw;
    if (raw && typeof raw === "object" && raw._id) return String(raw._id);
    return "";
  });

  const [amount, setAmount] = useState<string>(
    initial ? String(initial.amount) : ""
  );
  const [note, setNote] = useState<string>(initial?.note ?? "");
  const [frequency, setFrequency] = useState<Frequency>(
    (initial?.frequency as Frequency) ?? "monthly"
  );

  const [startDate, setStartDate] = useState<string>(
    initial
      ? dayjs(initial.startDate).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD")
  );

  const [endDate, setEndDate] = useState<string>(
    initial?.endDate ? dayjs(initial.endDate).format("YYYY-MM-DD") : ""
  );

  const [saving, setSaving] = useState(false);

  // load categories theo loại
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r: any = await listCategories({ type });
        const data: Category[] = Array.isArray(r) ? r : r?.data ?? [];
        if (alive) setCats(data);
      } catch {
        if (alive) setCats([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, [type]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryId || !amount) return;

    const payload: RecurringUpsert = {
      categoryId,
      type,
      amount,
      note,
      frequency,
      startDate: fmtDate(startDate)!,
      endDate: fmtDate(endDate),
    };

    setSaving(true);
    try {
      await onSubmit(payload);
    } finally {
      setSaving(false);
    }
  }

  // ===== PREVIEW =====
  const prettyAmount = useMemo(
    () => (amount ? Number(amount).toLocaleString() : "0"),
    [amount]
  );

  const selectedCat = useMemo(
    () => cats.find((c) => c._id === categoryId),
    [cats, categoryId]
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-lg space-y-4 rounded-2xl border border-blue-900/40 bg-[#0b1220]/95 p-5 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-blue-400">
            {initial ? "Sửa thu/chi định kỳ" : "Thêm thu/chi định kỳ"}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="rounded px-3 py-1 text-sm text-gray-300 hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        {/* Preview */}
        <div
          className={`rounded-xl border p-3 text-sm
            ${
              type === "income"
                ? "border-emerald-600/40 bg-emerald-600/10 text-emerald-300"
                : "border-rose-600/40 bg-rose-600/10 text-rose-300"
            }`}
        >
          <div className="flex items-center justify-between">
            <div className="text-xs opacity-80">Xem trước</div>
            <span className="text-xs rounded-full px-2 py-0.5 bg-black/30">
              {type === "income" ? "Thu" : "Chi"}
            </span>
          </div>
          <div className="mt-1 font-semibold">
            {prettyAmount} đ • {freqLabel(frequency)}
          </div>
          <div className="text-xs opacity-80">
            {selectedCat?.name || "Chưa chọn danh mục"}
          </div>
          <div className="mt-1 text-xs opacity-70">
            Áp dụng từ {dayjs(startDate).format("DD/MM/YYYY")}
            {endDate
              ? ` đến ${dayjs(endDate).format("DD/MM/YYYY")}`
              : " (không giới hạn)"}
          </div>
        </div>

        {/* TYPE + CATEGORY */}
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm text-gray-300">
            Loại
            <select
              value={type}
              onChange={(e) => setType(e.target.value as CategoryKind)}
              className="rounded-lg border border-blue-900/40 bg-[#0f172a]/80 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="expense">Chi</option>
              <option value="income">Thu</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm text-gray-300">
            Danh mục
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-lg border border-blue-900/40 bg-[#0f172a]/80 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600"
              required
            >
              <option value="">-- Chọn --</option>
              {cats.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* AMOUNT + FREQUENCY */}
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm text-gray-300">
            Số tiền
            <input
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="rounded-lg border border-blue-900/40 bg-[#0f172a]/80 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-gray-300">
            Chu kỳ
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as Frequency)}
              className="rounded-lg border border-blue-900/40 bg-[#0f172a]/80 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="daily">Hàng ngày</option>
              <option value="weekly">Hàng tuần</option>
              <option value="monthly">Hàng tháng</option>
              <option value="yearly">Hàng năm</option>
            </select>
          </label>
        </div>

        {/* START + END DATE */}
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm text-gray-300">
            Ngày bắt đầu
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-blue-900/40 bg-[#0f172a]/80 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-gray-300">
            Ngày kết thúc (tuỳ chọn)
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-blue-900/40 bg-[#0f172a]/80 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
        </div>

        {/* NOTE */}
        <label className="flex flex-col gap-1 text-sm text-gray-300">
          Ghi chú
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="rounded-lg border border-blue-900/40 bg-[#0f172a]/80 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="Ví dụ: tiền thuê nhà, lương..."
          />
        </label>

        {/* BUTTONS */}
        <div className="flex justify-end gap-2 pt-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-lg border border-blue-900/40 px-4 py-2 text-gray-200 hover:bg-blue-900/30 transition disabled:opacity-60"
          >
            Huỷ
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 transition disabled:opacity-60"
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
      </motion.form>
    </div>
  );
}
