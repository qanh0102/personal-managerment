"use client";
import Protected from "@/components/Protected";
import { useEffect, useState } from "react";
import { createRecurring, deleteRecurring, listRecurring, updateRecurring, Recurring, RecurringUpsert } from "@/lib/recurring";
import RecurringForm from "@/components/recurring/RecurringForm";

export default function RecurringPage() {
  const [items, setItems] = useState<Recurring[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<Recurring | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const reload = async () => {
    setErr(null);
    setLoading(true);
    try {
      const res = await listRecurring();
      setItems(res);
    } catch (e: any) {
      setErr(e?.response?.data?.message || e?.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { reload(); }, []);

  const onCreate = async (payload: RecurringUpsert) => { await createRecurring(payload); await reload(); };
  const onUpdate = async (id: string, payload: RecurringUpsert) => { await updateRecurring(id, payload); setEditItem(null); await reload(); };
  const onDelete = async (id: string) => { if (!confirm("Xóa giao dịch lặp này?")) return; await deleteRecurring(id); await reload(); };

  return (
    <Protected>
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Giao dịch lặp lại</h1>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border bg-white p-4">
            <h2 className="mb-3 font-medium">{editItem ? "Sửa giao dịch lặp" : "Thêm giao dịch lặp"}</h2>
            <RecurringForm
              defaultValue={editItem || undefined}
              onSubmit={async (data) => { editItem ? await onUpdate(editItem._id, data) : await onCreate(data); }}
              onCancel={() => setEditItem(null)}
            />
          </div>

          <div className="rounded-2xl border bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-medium">Danh sách</h2>
              <button onClick={reload} className="rounded border px-3 py-1 text-sm">Tải lại</button>
            </div>
            {err && <div className="mb-2 rounded bg-red-100 p-2 text-sm text-red-700">{err}</div>}
            {loading ? (
              <div className="text-sm text-gray-500">Đang tải...</div>
            ) : (
              <ul className="divide-y">
                {items.map(r => (
                  <li key={r._id} className="py-3 flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium">{r.title} · {r.type} {r.amount.toLocaleString()}</div>
                      <div className="text-sm text-gray-500">Chu kỳ: {r.frequency} · Bắt đầu: {new Date(r.startDate).toLocaleDateString()}</div>
                    </div>
                    <div className="flex gap-2">
                      <button className="rounded border px-3 py-1 text-sm" onClick={() => setEditItem(r)}>Sửa</button>
                      <button className="rounded border px-3 py-1 text-sm text-red-600" onClick={() => onDelete(r._id)}>Xóa</button>
                    </div>
                  </li>
                ))}
                {items.length === 0 && <li className="py-6 text-sm text-gray-500">Chưa có giao dịch lặp</li>}
              </ul>
            )}
          </div>
        </div>
      </div>
    </Protected>
  );
}
