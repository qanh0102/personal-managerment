"use client";

import Protected from "@/components/Protected";
import { useEffect, useState } from "react";
import { createTask, deleteTask, listTasks, updateTask, Task } from "@/lib/tasks";
import TaskForm from "@/components/tasks/TaskForm";

export default function TasksPage() {
  const [items, setItems] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<Task | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const reload = async () => {
    setErr(null);
    setLoading(true);
    try {
      const data = await listTasks();
      setItems(data);
    } catch (e: any) {
      setErr(e?.response?.data?.message || e?.message || "Load tasks failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { reload(); }, []);

  async function onCreate(payload: any) {
    await createTask(payload);
    window.location.reload(); // 🔄 f5 lại trang sau khi lưu
  }
  async function onUpdate(id: string, payload: any) {
    await updateTask(id, payload);
    window.location.reload(); // 🔄 f5 lại trang sau khi sửa
  }
  async function onDelete(id: string) {
    if (!confirm("Xóa công việc này?")) return;
    await deleteTask(id);
    window.location.reload(); // 🔄 f5 lại trang sau khi xóa
  }

  return (
    <Protected>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Công việc</h2>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Form */}
          <div className="rounded-2xl border bg-white p-4 dark:bg-zinc-900">
            <h3 className="mb-3 font-medium">{editItem ? "Sửa công việc" : "Thêm công việc"}</h3>
            <TaskForm
              defaultValue={editItem || undefined}
              onSubmit={async (data) => {
                if (editItem) await onUpdate(editItem._id, data);
                else await onCreate(data);
              }}
              onCancel={() => {
                setEditItem(null);
                window.location.reload(); // 🔄 f5 lại trang khi bấm hủy
              }}
            />
          </div>

          {/* Danh sách */}
          <div className="rounded-2xl border bg-white p-4 dark:bg-zinc-900">
            <h3 className="mb-3 font-medium">Danh sách</h3>
            {loading ? (
              <p>Đang tải…</p>
            ) : err ? (
              <p className="text-red-500">{err}</p>
            ) : items.length === 0 ? (
              <p>Chưa có công việc</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500">
                    <th className="p-2">Tiêu đề</th>
                    <th className="p-2">Trạng thái</th>
                    <th className="p-2">Ưu tiên</th>
                    <th className="p-2">Hạn</th>
                    <th className="p-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((t) => (
                    <tr key={t._id} className="border-t">
                      <td className="p-2">{t.title}</td>
                      <td className="p-2">{t.status}</td>
                      <td className="p-2">{t.priority}</td>
                      <td className="p-2">{t.dueDate ? t.dueDate.slice(0,10) : "-"}</td>
                      <td className="p-2 text-right">
                        <button onClick={()=>setEditItem(t)} className="mr-2 rounded bg-indigo-600 px-2 py-1 text-white">Sửa</button>
                        <button onClick={()=>onDelete(t._id)} className="rounded bg-rose-600 px-2 py-1 text-white">Xóa</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </Protected>
  );
}
