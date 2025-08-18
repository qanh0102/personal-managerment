"use client";

import { useEffect, useState } from "react";
import { createCategory, listCategories } from "@/lib/categories";
import type { Transaction, TransactionUpsert, TxKind } from "@/lib/transactions";

type Cat = { _id: string; name: string; type: TxKind };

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

  // vẫn giữ cats để khớp tên -> id (tránh tạo trùng) nhưng KHÔNG hiển thị gợi ý
  const [cats, setCats] = useState<Cat[]>([]);
  const [categoryInput, setCategoryInput] = useState<string>("");
  const [selectedCatId, setSelectedCatId] = useState<string>("");

  async function loadCats(k: "income" | "expense") {
    try {
      const data = await listCategories({ type: k, limit: 200 });
      setCats((data || []).map((c: any) => ({ _id: c._id, name: c.name, type: k })));
    } catch {
      setCats([]);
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
      setCategoryInput("");
      setSelectedCatId("");
      return;
    }

    const k: TxKind = (initial.kind ?? (initial as any).type) === "income" ? "income" : "expense";
    setKind(k);
    setAmount(Number(initial.amount || 0));
    setDate(new Date(initial.date).toISOString().slice(0, 10));
    setNote(initial.note || "");

    if (initial.categoryId && typeof initial.categoryId === "object") {
      setSelectedCatId(initial.categoryId._id);
      setCategoryInput(initial.categoryId.name || "");
    } else {
      setSelectedCatId(String(initial.categoryId || ""));
      setCategoryInput((initial as any).categoryName || "");
    }
  }, [initial]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    let finalCategoryId = selectedCatId;

    // nếu người dùng chỉ nhập tên, thử khớp tên -> id, nếu chưa có thì tạo mới (giữ nguyên logic cũ)
    if (!finalCategoryId && categoryInput.trim()) {
      const existed = cats.find(
        (c) => c.name.trim().toLowerCase() === categoryInput.trim().toLowerCase()
      );
      if (existed) {
        finalCategoryId = existed._id;
      } else {
        const created = await createCategory({ name: categoryInput.trim(), type: kind });
        finalCategoryId = created._id;
        setCats((prev) => [{ _id: created._id, name: created.name, type: kind }, ...prev]);
      }
    }

    const payload: TransactionUpsert = {
      kind,
      amount: Number(amount || 0),
      date: new Date(date).toISOString(),
      note: note || "",
      categoryId: finalCategoryId,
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
  }

  if (!open) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <form onSubmit={onSubmit} className="space-y-4">
        {/* Thu / Chi + Số tiền */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="text-sm">Loại</label>
            <select
              className="mt-1 w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
              value={kind}
              onChange={(e) => setKind(e.target.value as TxKind)}
            >
              <option value="expense">Chi</option>
              <option value="income">Thu</option>
            </select>
          </div>

          <div>
            <label className="text-sm">Số tiền</label>
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              required
            />
          </div>
        </div>

        {/* Danh mục: chỉ input thường, KHÔNG gợi ý */}
        <div>
          <label className="text-sm">Danh mục</label>
          <input
            className="mt-1 w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Nhập danh mục…"
            value={categoryInput}
            onChange={(e) => {
              setCategoryInput(e.target.value);
              setSelectedCatId(""); // gõ tay thì bỏ chọn id cũ
            }}
            required
          />
        </div>

        {/* Ngày + Ghi chú */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="text-sm">Ngày</label>
            <input
              type="date"
              className="mt-1 w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm">Ghi chú</label>
            <input
              className="mt-1 w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="(tuỳ chọn)"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded border px-4 py-2">
            Hủy
          </button>
          <button className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500" type="submit">
            Lưu
          </button>
        </div>
      </form>
    </div>
  );
}
