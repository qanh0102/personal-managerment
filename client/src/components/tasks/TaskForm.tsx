"use client";
import { useEffect, useState } from "react";
import { Task, TaskCreate } from "@/lib/tasks";

export default function TaskForm({
  defaultValue,
  onSubmit,
  onCancel,
}: {
  defaultValue?: Task;
  onSubmit: (payload: TaskCreate) => Promise<void> | void;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState<TaskCreate>({
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
    dueDate: "",
    tags: [],
  });

  useEffect(() => {
    if (defaultValue) {
      setForm({
        title: defaultValue.title,
        description: defaultValue.description || "",
        status: defaultValue.status,
        priority: defaultValue.priority,
        dueDate: defaultValue.dueDate ? defaultValue.dueDate.slice(0, 10) : "",
        tags: defaultValue.tags || [],
      });
    }
  }, [defaultValue]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      ...form,
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="text-sm">Tiêu đề</label>
        <input
          className="mt-1 w-full rounded border px-3 py-2"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          required
        />
      </div>

      <div>
        <label className="text-sm">Mô tả</label>
        <textarea
          className="mt-1 w-full rounded border px-3 py-2"
          rows={3}
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-sm">Trạng thái</label>
          <select
            className="mt-1 w-full rounded border px-3 py-2"
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as any }))}
          >
            <option value="todo">Chưa làm</option>
            <option value="doing">Đang làm</option>
            <option value="done">Hoàn thành</option>
          </select>
        </div>
        <div>
          <label className="text-sm">Ưu tiên</label>
          <select
            className="mt-1 w-full rounded border px-3 py-2"
            value={form.priority}
            onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as any }))}
          >
            <option value="low">Thấp</option>
            <option value="medium">Trung bình</option>
            <option value="high">Cao</option>
          </select>
        </div>
        <div>
          <label className="text-sm">Hạn</label>
          <input
            type="date"
            className="mt-1 w-full rounded border px-3 py-2"
            value={form.dueDate || ""}
            onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-lg border px-4 py-2">Hủy</button>
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-white">Lưu</button>
      </div>
    </form>
  );
}
