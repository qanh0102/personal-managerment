"use client";

import { useState } from "react";
import { createDebt } from "@/lib/debts";
import type { DebtType } from "@/lib/debts";

export default function DebtForm({ onCreated }: { onCreated: () => void }) {
  const [type, setType] = useState<DebtType>("loan");
  const [title, setTitle] = useState("");
  const [totalAmount, setTotalAmount] = useState<number | "">("");
  const [months, setMonths] = useState<number>(1);
  const [startDate, setStartDate] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const isValid =
    title.trim() &&
    totalAmount !== "" &&
    totalAmount > 0 &&
    months > 0 &&
    startDate;

  const monthlyAmount =
    totalAmount !== "" && months > 0
      ? Math.round(Number(totalAmount) / months)
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setLoading(true);
    try {
      await createDebt({
        type,
        title,
        totalAmount: Number(totalAmount),
        months,
        startDate,
        note,
      });
      onCreated();
      setTitle("");
      setTotalAmount("");
      setMonths(1);
      setStartDate("");
      setNote("");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 border border-gray-700 p-5 rounded-lg bg-neutral-900"
    >
      <h2 className="text-lg font-semibold">
        Thêm khoản {type === "loan" ? "vay nợ" : "trả góp"}
      </h2>

      {/* Loại khoản */}
      <div className="space-y-1">
        <label className="text-sm text-gray-400">Loại khoản</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as DebtType)}
          className="border border-gray-700 bg-black p-2 w-full rounded"
        >
          <option value="loan">Vay nợ</option>
          <option value="installment">Trả góp</option>
        </select>
      </div>

      {/* Tiêu đề */}
      <div className="space-y-1">
        <label className="text-sm text-gray-400">Tiêu đề</label>
        <input
          className="border border-gray-700 bg-black p-2 w-full rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      {/* Tổng tiền */}
      <div className="space-y-1">
        <label className="text-sm text-gray-400">Tổng số tiền</label>
        <input
          type="number"
          className="border border-gray-700 bg-black p-2 w-full rounded"
          value={totalAmount}
          onChange={(e) =>
            setTotalAmount(
              e.target.value === "" ? "" : Number(e.target.value)
            )
          }
          min={0}
          required
        />
        {totalAmount !== "" && (
          <div className="text-xs text-gray-500">
            Tổng: {Number(totalAmount).toLocaleString()} đ
          </div>
        )}
      </div>

      {/* Số tháng + ngày */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-sm text-gray-400">Số tháng trả</label>
          <input
            type="number"
            className="border border-gray-700 bg-black p-2 w-full rounded"
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            min={1}
            required
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm text-gray-400">Ngày bắt đầu</label>
          <input
            type="date"
            className="border border-gray-700 bg-black p-2 w-full rounded"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>
      </div>

      {/* PREVIEW MỖI THÁNG */}
      {isValid && (
        <div className="rounded border border-blue-700 bg-blue-900/20 p-3 text-sm">
          <div className="text-blue-400 font-medium">
            📌 Dự kiến mỗi tháng trả:
          </div>
          <div className="text-lg font-semibold text-blue-300">
            {monthlyAmount.toLocaleString()} đ / tháng
          </div>
        </div>
      )}

      {/* Ghi chú */}
      <div className="space-y-1">
        <label className="text-sm text-gray-400">Ghi chú</label>
        <textarea
          className="border border-gray-700 bg-black p-2 w-full rounded resize-none"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      <button
        disabled={!isValid || loading}
        className={`w-full py-2 rounded font-medium transition
          ${
            !isValid || loading
              ? "bg-gray-700 text-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-500 text-white"
          }`}
      >
        {loading ? "Đang tạo..." : "Tạo khoản vay"}
      </button>
    </form>
  );
}
