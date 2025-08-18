"use client";
import { useEffect, useState } from "react";
import { RecurringUpsert } from "@/lib/recurring";

export default function RecurringForm({
  defaultValue,
  onSubmit,
  onCancel,
}: {
  defaultValue?: RecurringUpsert;
  onSubmit: (payload: RecurringUpsert) => Promise<void> | void;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState<RecurringUpsert>({
    title: "",
    type: "expense",
    amount: 0,
    startDate: new Date().toISOString().slice(0, 10),
    frequency: "monthly",
  });

  useEffect(() => {
    if (defaultValue) {
      setForm({
        title: defaultValue.title,
        type: defaultValue.type,
        amount: defaultValue.amount,
        startDate: (defaultValue.startDate || new Date().toISOString()).slice(0, 10),
        frequency: defaultValue.frequency,
      });
    }
  }, [defaultValue]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      ...form,
      startDate: new Date(form.startDate).toISOString(),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="text-sm">Tiêu đề</label>
        <input className="mt-1 w-full rounded border px-3 py-2" value={form.title}
          onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-sm">Loại</label>
          <select className="mt-1 w-full rounded border px-3 py-2" value={form.type}
            onChange={e => setForm(f => ({ ...f, type: e.target.value as "income" | "expense" }))}>
            <option value="expense">Chi</option>
            <option value="income">Thu</option>
          </select>
        </div>
        <div>
          <label className="text-sm">Số tiền</label>
          <input type="number" min={0} className="mt-1 w-full rounded border px-3 py-2"
            value={form.amount} onChange={e => setForm(f => ({ ...f, amount: Number(e.target.value) }))} required />
        </div>
        <div>
          <label className="text-sm">Bắt đầu</label>
          <input type="date" className="mt-1 w-full rounded border px-3 py-2"
            value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} required />
        </div>
      </div>
      <div>
        <label className="text-sm">Chu kỳ</label>
        <select className="mt-1 w-full rounded border px-3 py-2" value={form.frequency}
          onChange={e => setForm(f => ({ ...f, frequency: e.target.value as any }))}>
          <option value="daily">Hàng ngày</option>
          <option value="weekly">Hàng tuần</option>
          <option value="monthly">Hàng tháng</option>
          <option value="yearly">Hàng năm</option>
        </select>
      </div>
      <div className="flex gap-2">
        <button className="rounded bg-black px-4 py-2 text-white" type="submit">Lưu</button>
        {onCancel && <button className="rounded border px-4 py-2" type="button" onClick={onCancel}>Hủy</button>}
      </div>
    </form>
  );
}
