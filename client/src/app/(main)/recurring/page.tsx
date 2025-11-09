// client/src/app/recurring/page.tsx
"use client";

import { useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  listRecurring,
  deleteRecurring,
  createRecurring,
  updateRecurring,
  Recurring,
  RecurringUpsert,
  getCategoryName,
} from "@/lib/recurring";
import RecurringForm from "@/components/recurring/RecurringForm";
import toast from "react-hot-toast";

export default function RecurringPage() {
  const [rows, setRows] = useState<Recurring[]>([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Recurring | null>(null);

  async function fetchList() {
    setLoading(true);
    try {
      const r = await listRecurring({ page: 1, limit: 50 });
      setRows(r.data || []);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Tải danh sách thất bại");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchList(); }, []);

  const onCreate = async (payload: RecurringUpsert) => {
    try {
      await createRecurring(payload);
      toast.success("Đã thêm");
      setOpenForm(false);
      await fetchList();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Thêm thất bại");
    }
  };

  const onUpdate = async (payload: RecurringUpsert) => {
    if (!editing) return;
    try {
      await updateRecurring(editing._id, payload);
      toast.success("Đã cập nhật");
      setEditing(null);
      setOpenForm(false);
      await fetchList();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Cập nhật thất bại");
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm("Xoá lịch thu/chi định kỳ?")) return;
    try {
      await deleteRecurring(id);
      toast.success("Đã xoá");
      await fetchList();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Xoá thất bại");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Thu/Chi định kỳ</h1>
        <button
          className="px-4 py-2 rounded bg-black text-white"
          onClick={() => { setEditing(null); setOpenForm(true); }}
        >
          Thêm mới
        </button>
      </div>

      {openForm && (
        <RecurringForm
          initial={editing}
          onSubmit={editing ? onUpdate : onCreate}
          onCancel={() => { setOpenForm(false); setEditing(null); }}
        />
      )}

      <div className="overflow-auto border rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-3">Loại</th>
              <th className="text-left p-3">Danh mục</th>
              <th className="text-right p-3">Số tiền</th>
              <th className="text-left p-3">Chu kỳ</th>
              <th className="text-left p-3">Bắt đầu</th>
              <th className="text-left p-3">Kết thúc</th>
              <th className="text-left p-3">Lần chạy kế</th>
              <th className="text-left p-3">Ghi chú</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="p-3" colSpan={9}>Đang tải...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="p-3" colSpan={9}>Chưa có lịch định kỳ</td></tr>
            ) : rows.map((r) => (
              <tr key={r._id} className="border-t">
                <td className="p-3">{r.type === "income" ? "Thu" : "Chi"}</td>
                <td className="p-3">{getCategoryName(r)}</td>
                <td className="p-3 text-right">{Number(r.amount).toLocaleString()}</td>
                <td className="p-3">{r.frequency}</td>
                <td className="p-3">{dayjs(r.startDate).format("DD/MM/YYYY")}</td>
                <td className="p-3">{r.endDate ? dayjs(r.endDate).format("DD/MM/YYYY") : "-"}</td>
                <td className="p-3">{dayjs(r.nextRun).format("DD/MM/YYYY HH:mm")}</td>
                <td className="p-3">{r.note || "-"}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <button className="px-3 py-1 rounded border" onClick={() => { setEditing(r); setOpenForm(true); }}>
                      Sửa
                    </button>
                    <button className="px-3 py-1 rounded border" onClick={() => onDelete(r._id)}>
                      Xoá
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
