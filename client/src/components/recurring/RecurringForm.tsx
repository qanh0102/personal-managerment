"use client";

import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { listCategories, Category, CategoryKind } from "@/lib/categories";
import { Recurring, RecurringUpsert, Frequency } from "@/lib/recurring";

export default function RecurringForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Recurring | null;
  onSubmit: (payload: RecurringUpsert) => Promise<void> | void;
  onCancel?: () => void;
}) {
  const [cats, setCats] = useState<Category[]>([]);
  const [type, setType] = useState<CategoryKind>(
    (initial?.type as CategoryKind) ?? "expense"
  );
  const [categoryId, setCategoryId] = useState<string>(() => {
    const raw = initial?.categoryId as any;
    if (!raw) return "";
    if (typeof raw === "string") return raw;
    if (typeof raw === "object" && raw._id) return String(raw._id);
    return "";
  });
  const [amount, setAmount] = useState<string>(initial ? String(initial.amount) : "");
  const [note, setNote] = useState<string>(initial?.note ?? "");
  const [frequency, setFrequency] = useState<Frequency>(
    (initial?.frequency as Frequency) ?? "monthly"
  );
  const [startDate, setStartDate] = useState<string>(
    initial ? dayjs(initial.startDate).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD")
  );
  const [endDate, setEndDate] = useState<string>(
    initial?.endDate ? dayjs(initial.endDate).format("YYYY-MM-DD") : ""
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r: any = await listCategories({ type });
        const data: Category[] = Array.isArray(r) ? r : (r?.data ?? []);
        if (alive) setCats(data);
      } catch {
        if (alive) setCats([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, [type]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      categoryId,
      type,
      amount,
      note,
      frequency,
      startDate,
      endDate: endDate || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 p-4 rounded-xl border">
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-sm">Loại</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as CategoryKind)}
            className="border p-2 rounded"
          >
            <option value="expense">Chi</option>
            <option value="income">Thu</option>
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm">Danh mục</span>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="border p-2 rounded"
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

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-sm">Số tiền</span>
          <input
            type="number"
            min={0}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="border p-2 rounded"
            required
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm">Chu kỳ</span>
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as Frequency)}
            className="border p-2 rounded"
          >
            <option value="daily">Hàng ngày</option>
            <option value="weekly">Hàng tuần</option>
            <option value="monthly">Hàng tháng</option>
            <option value="yearly">Hàng năm</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-sm">Ngày bắt đầu</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border p-2 rounded"
            required
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm">Ngày kết thúc (tuỳ chọn)</span>
        <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border p-2 rounded"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-sm">Ghi chú</span>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="border p-2 rounded"
        />
      </label>

      <div className="flex gap-2 pt-2">
        <button type="submit" className="px-4 py-2 rounded bg-black text-white">
          Lưu
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded border">
            Huỷ
          </button>
        )}
      </div>
    </form>
  );
}
