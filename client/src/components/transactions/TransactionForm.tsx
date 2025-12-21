"use client";

import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { motion } from "framer-motion";
import { listCategories, type Category } from "@/lib/categories";
import type { Transaction, TransactionUpsert, TxKind } from "@/lib/transactions";

export default function TransactionForm({
  initial,
  open,
  onClose,
  onSaved,
}: {
  initial?: Transaction | null;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  /* =======================
     STATE
  ======================= */
  const [kind, setKind] = useState<TxKind>("expense");
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [note, setNote] = useState("");

  const [cats, setCats] = useState<Category[]>([]);
  const [selectedCatId, setSelectedCatId] = useState("");

  const [loadingCats, setLoadingCats] = useState(false);
  const [saving, setSaving] = useState(false);

  /* =======================
     LOAD CATEGORIES
  ======================= */
  async function loadCategories(txKind: TxKind) {
    setLoadingCats(true);
    try {
      const data = await listCategories({ type: txKind, limit: 200 } as any);
      const list: Category[] = Array.isArray(data) ? data : [];
      setCats(list);
      setSelectedCatId(list.length ? String(list[0]._id) : "");
    } catch {
      setCats([]);
      setSelectedCatId("");
    } finally {
      setLoadingCats(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    loadCategories(kind);
  }, [open, kind]);

  useEffect(() => {
    if (!initial) return;

    const k: TxKind =
      initial.type === "income" || (initial as any).kind === "income"
        ? "income"
        : "expense";

    setKind(k);
    setAmount(Number(initial.amount || 0));
    setDate(new Date(initial.date).toISOString().slice(0, 10));
    setNote(initial.note || "");

    if (typeof initial.categoryId === "object") {
      setSelectedCatId(String((initial.categoryId as any)._id));
    } else {
      setSelectedCatId(String(initial.categoryId || ""));
    }
  }, [initial]);

  /* =======================
     SUBMIT
  ======================= */
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCatId) return alert("Vui lòng chọn danh mục");

    setSaving(true);
    try {
      const payload: TransactionUpsert = {
        kind,
        amount,
        date: new Date(date).toISOString(),
        note: note.trim(),
        categoryId: selectedCatId,
      };

      if (initial?._id) {
        const { updateTransaction } = await import("@/lib/transactions");
        await updateTransaction(initial._id, payload);
      } else {
        const { createTransaction } = await import("@/lib/transactions");
        await createTransaction(payload);
      }

      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  const selectedCat = cats.find((c) => String(c._id) === selectedCatId);

  /* =======================
     RENDER
  ======================= */
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="
        rounded-2xl border border-blue-900/40 bg-[#0b1220]/95
        backdrop-blur-xl p-6 text-gray-200 space-y-5
        shadow-[0_0_35px_-10px_rgba(59,130,246,0.65)]
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3
          className={`text-lg font-semibold ${
            kind === "income" ? "text-emerald-400" : "text-rose-400"
          }`}
        >
          {initial ? "Sửa giao dịch" : "Thêm giao dịch"}
        </h3>
        <button
          onClick={onClose}
          className="rounded px-2 py-1 text-gray-400 hover:bg-white/10"
        >
          ✕
        </button>
      </div>

      {/* Preview */}
      <div
        className={`rounded-xl border p-3 text-sm ${
          kind === "income"
            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
            : "border-rose-500/40 bg-rose-500/10 text-rose-300"
        }`}
      >
        <div className="flex justify-between text-xs opacity-80">
          <span>Xem trước</span>
          <span>{kind === "income" ? "Thu" : "Chi"}</span>
        </div>
        <div className="mt-1 font-semibold text-base">
          {amount.toLocaleString()} đ
        </div>
        <div className="text-xs opacity-80">
          {selectedCat?.name || "Chưa chọn danh mục"} •{" "}
          {dayjs(date).format("DD/MM/YYYY")}
          {note && ` • ${note}`}
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {/* Kind + Amount */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-blue-300">Loại</label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as TxKind)}
              className="mt-1 w-full rounded-lg bg-[#1e293b]/70 border border-blue-900/40 px-3 py-2"
            >
              <option value="income">Thu</option>
              <option value="expense">Chi</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-blue-300">Số tiền (VNĐ)</label>
            <input
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(+e.target.value)}
              className="mt-1 w-full rounded-lg bg-[#1e293b]/70 border border-blue-900/40 px-3 py-2 text-lg font-semibold"
              required
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="text-sm text-blue-300">Danh mục</label>
          <select
            value={selectedCatId}
            onChange={(e) => setSelectedCatId(e.target.value)}
            className="mt-1 w-full rounded-lg bg-[#1e293b]/70 border border-blue-900/40 px-3 py-2"
          >
            {loadingCats && <option>Đang tải...</option>}
            {!loadingCats &&
              cats.map((c) => (
                <option key={String(c._id)} value={String(c._id)}>
                  {c.name}
                </option>
              ))}
          </select>
        </div>

        {/* Date + Note */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-blue-300">Ngày</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 w-full rounded-lg bg-[#1e293b]/70 border border-blue-900/40 px-3 py-2"
            />
          </div>

          <div>
            <label className="text-sm text-blue-300">Ghi chú</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="(tuỳ chọn)"
              className="mt-1 w-full rounded-lg bg-[#1e293b]/70 border border-blue-900/40 px-3 py-2"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-blue-900/40 px-4 py-2 text-gray-300 hover:bg-blue-900/20"
          >
            Hủy
          </button>
          <button
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white font-medium hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
