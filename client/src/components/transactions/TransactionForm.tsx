"use client";

import { useEffect, useState } from "react";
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
  const [kind, setKind] = useState<TxKind>("expense");
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState<string>("");

  const [cats, setCats] = useState<Category[]>([]);
  const [selectedCatId, setSelectedCatId] = useState<string>("");

  const [saving, setSaving] = useState(false);
  const [loadingCats, setLoadingCats] = useState(false);

  // Load danh mục theo loại Thu/Chi
  async function loadCats(k: TxKind) {
    setLoadingCats(true);
    try {
      const data = await listCategories({ type: k, limit: 200 } as any);
      setCats(Array.isArray(data) ? data : []);
      if (!Array.isArray(data) || data.length === 0) {
        setSelectedCatId("");
      } else {
        setSelectedCatId((prev) => prev || String(data[0]._id));
      }
    } catch {
      setCats([]);
      setSelectedCatId("");
    } finally {
      setLoadingCats(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    loadCats(kind);
  }, [open, kind]);

  useEffect(() => {
    if (!initial) {
      setKind("expense");
      setAmount(0);
      setDate(new Date().toISOString().slice(0, 10));
      setNote("");
      setSelectedCatId("");
      return;
    }

    const k: TxKind =
      ((initial as any).kind ?? (initial as any).type) === "income" ? "income" : "expense";

    setKind(k);
    setAmount(Number((initial as any).amount || 0));
    setDate(new Date((initial as any).date).toISOString().slice(0, 10));
    setNote((initial as any).note || "");

    if ((initial as any).categoryId && typeof (initial as any).categoryId === "object") {
      setSelectedCatId(String((initial as any).categoryId._id));
    } else {
      setSelectedCatId(String((initial as any).categoryId || ""));
    }
  }, [initial]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCatId) {
      alert("Vui lòng chọn danh mục");
      return;
    }
    setSaving(true);

    try {
      const payload: TransactionUpsert = {
        kind,
        amount: Number(amount || 0),
        date: new Date(date).toISOString(),
        note: note || "",
        categoryId: selectedCatId,
      };

      if (initial && (initial as any)._id) {
        const { updateTransaction } = await import("@/lib/transactions");
        await updateTransaction((initial as any)._id, payload);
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

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.93, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="
        rounded-2xl border border-blue-900/40 bg-[#0f172a]/80 
        backdrop-blur-xl p-6 shadow-[0_0_35px_-8px_rgba(59,130,246,0.7)]
        text-gray-200 space-y-5
      "
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {/* Thu / Chi + Số tiền */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm text-blue-300">Loại</label>
            <select
              className="
                mt-1 w-full rounded-lg border border-blue-900/40 bg-[#1e293b]/60 text-gray-100
                px-3 py-2 text-sm outline-none transition
                focus:ring-2 focus:ring-blue-500
              "
              value={kind}
              onChange={(e) => setKind(e.target.value as TxKind)}
            >
              <option value="income">Thu</option>
              <option value="expense">Chi</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-blue-300">Số tiền</label>
            <input
              type="number"
              min={0}
              className="
                mt-1 w-full rounded-lg border border-blue-900/40 bg-[#1e293b]/60
                text-gray-100 px-3 py-2 text-sm outline-none transition
                focus:ring-2 focus:ring-blue-600
              "
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              required
            />
          </div>
        </div>

        {/* Danh mục */}
        <div>
          <label className="text-sm text-blue-300">Danh mục</label>
          <select
            value={selectedCatId}
            onChange={(e) => setSelectedCatId(e.target.value)}
            className="
              mt-1 w-full rounded-lg border border-blue-900/40 bg-[#1e293b]/60 text-gray-100
              px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-blue-500
            "
          >
            {loadingCats && <option>Đang tải...</option>}
            {!loadingCats && cats.length === 0 && (
              <option value="">(Chưa có danh mục — hãy thêm ở trang Danh mục)</option>
            )}
            {!loadingCats &&
              cats.map((c) => (
                <option key={String(c._id)} value={String(c._id)}>
                  {c.name}
                </option>
              ))}
          </select>
        </div>

        {/* Ngày + Ghi chú */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm text-blue-300">Ngày</label>
            <input
              type="date"
              className="
                mt-1 w-full rounded-lg border border-blue-900/40 bg-[#1e293b]/60 text-gray-100
                px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-blue-600
              "
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-sm text-blue-300">Ghi chú</label>
            <input
              className="
                mt-1 w-full rounded-lg border border-blue-900/40 bg-[#1e293b]/60 text-gray-100
                px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-blue-600
              "
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="(tuỳ chọn)"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="
              rounded-lg border border-blue-900/40 px-4 py-2 text-gray-300 
              hover:bg-blue-900/20 transition
            "
          >
            Hủy
          </button>

          <button
            className="
              rounded-lg bg-blue-600 px-4 py-2 text-white font-medium 
              hover:bg-blue-700 shadow-[0_0_18px_rgba(59,130,246,0.7)]
              transition disabled:opacity-50
            "
            type="submit"
            disabled={saving}
          >
            {saving ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
