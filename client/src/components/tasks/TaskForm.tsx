"use client";

import { useEffect, useState } from "react";
import { Task, TaskCreate } from "@/lib/tasks";
import { motion } from "framer-motion";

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

  const editing = !!defaultValue;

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
    <motion.form
      onSubmit={submit}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      {/* Tiêu đề */}
      <div className="space-y-1">
        <label className="text-sm font-medium text-gray-300">Tiêu đề</label>
        <input
          className="w-full rounded-lg border border-blue-900/40 bg-[#020617]/60 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600 transition"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          required
        />
      </div>

      {/* Mô tả */}
      <div className="space-y-1">
        <label className="text-sm font-medium text-gray-300">Mô tả</label>
        <textarea
          className="w-full rounded-lg border border-blue-900/40 bg-[#020617]/60 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600 transition"
          rows={3}
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
        />
      </div>

      {/* Trạng thái – Ưu tiên – Hạn */}
      <div className="grid grid-cols-3 gap-3">
        {/* Trạng thái */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-300">Trạng thái</label>
          <select
            className="w-full rounded-lg border border-blue-900/40 bg-[#020617]/60 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600 transition"
            value={form.status}
            onChange={(e) =>
              setForm((f) => ({ ...f, status: e.target.value as any }))
            }
          >
            <option value="todo">Chưa làm</option>
            <option value="doing">Đang làm</option>
            <option value="done">Hoàn thành</option>
          </select>
        </div>

        {/* Ưu tiên */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-300">Ưu tiên</label>
          <select
            className="w-full rounded-lg border border-blue-900/40 bg-[#020617]/60 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600 transition"
            value={form.priority}
            onChange={(e) =>
              setForm((f) => ({ ...f, priority: e.target.value as any }))
            }
          >
            <option value="low">Thấp</option>
            <option value="medium">Trung bình</option>
            <option value="high">Cao</option>
          </select>
        </div>

        {/* Hạn */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-300">Hạn (tuỳ chọn)</label>
          <input
            type="date"
            className="w-full rounded-lg border border-blue-900/40 bg-[#020617]/60 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600 transition"
            value={form.dueDate || ""}
            onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="mt-4 flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-blue-900/40 px-4 py-2 text-gray-200 hover:bg-blue-900/30 transition"
          >
            Hủy
          </button>
        )}

        <button
          className="rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 hover:shadow-[0_0_15px_rgba(59,130,246,0.5)] transition"
        >
          {editing ? "Lưu thay đổi" : "Lưu"}
        </button>
      </div>
    </motion.form>
  );
}
