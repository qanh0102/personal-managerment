"use client";

import Protected from "@/components/Protected";
import { useEffect, useMemo, useState } from "react";
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
  Task,
  TaskStatus,
  TaskPriority,
} from "@/lib/tasks";
import TaskForm from "@/components/tasks/TaskForm";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import dayjs from "dayjs";

export default function TasksPage() {
  const [items, setItems] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<Task | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // bộ lọc & sort
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TaskStatus>("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | TaskPriority>("all");
  const [sortBy, setSortBy] = useState<"createdAt" | "dueDate" | "priority">("createdAt");

  async function reload() {
    setErr(null);
    setLoading(true);
    try {
      const data = await listTasks();
      setItems(data);
    } catch (e: any) {
      setErr(e?.response?.data?.message || e?.message || "Không tải được danh sách công việc");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reload();
  }, []);

  async function onCreate(payload: any) {
    await createTask(payload);
    toast.success("Đã thêm công việc");
    reload();
  }

  async function onUpdate(id: string, payload: any) {
    await updateTask(id, payload);
    toast.success("Cập nhật thành công");
    setEditItem(null);
    reload();
  }

  async function onDelete(id: string) {
    if (!confirm("Xóa công việc này?")) return;
    await deleteTask(id);
    toast.success("Đã xoá công việc");
    reload();
  }

  async function onMarkDone(id: string) {
    try {
      await updateTask(id, { status: "done" });
      toast.success("Đã đánh dấu hoàn thành");
      reload();
    } catch (e) {
      console.error(e);
      toast.error("Không thể cập nhật trạng thái");
    }
  }

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case "high":
        return "text-rose-400";
      case "medium":
        return "text-yellow-400";
      default:
        return "text-emerald-400";
    }
  };

  const getPriorityLabel = (priority: TaskPriority) => {
    switch (priority) {
      case "high":
        return "Cao";
      case "medium":
        return "Trung bình";
      default:
        return "Thấp";
    }
  };

  const getStatusLabel = (status: TaskStatus) => {
    switch (status) {
      case "todo":
        return "Chưa làm";
      case "doing":
        return "Đang làm";
      case "done":
        return "Hoàn thành";
    }
  };

  const getStatusBadgeClass = (status: TaskStatus) => {
    switch (status) {
      case "todo":
        return "bg-slate-700 text-slate-200";
      case "doing":
        return "bg-amber-500/20 text-amber-300 border border-amber-500/40";
      case "done":
        return "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40";
    }
  };

  const today = dayjs().startOf("day");

  // thống kê nhanh
  const stats = useMemo(() => {
    const total = items.length;
    const todo = items.filter((t) => t.status === "todo").length;
    const doing = items.filter((t) => t.status === "doing").length;
    const done = items.filter((t) => t.status === "done").length;
    const overdue = items.filter(
      (t) =>
        t.dueDate &&
        t.status !== "done" &&
        dayjs(t.dueDate).isBefore(today, "day")
    ).length;

    return { total, todo, doing, done, overdue };
  }, [items, today]);

  // sort helper
  const priorityRank: Record<TaskPriority, number> = {
    high: 0,
    medium: 1,
    low: 2,
  };

  const processedItems = useMemo(() => {
    let list = [...items];

    // search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description || "").toLowerCase().includes(q)
      );
    }

    // filter status
    if (statusFilter !== "all") {
      list = list.filter((t) => t.status === statusFilter);
    }

    // filter priority
    if (priorityFilter !== "all") {
      list = list.filter((t) => t.priority === priorityFilter);
    }

    // sort
    list.sort((a, b) => {
      if (sortBy === "dueDate") {
        const da = a.dueDate ? dayjs(a.dueDate).valueOf() : Infinity;
        const db = b.dueDate ? dayjs(b.dueDate).valueOf() : Infinity;
        return da - db;
      }
      if (sortBy === "priority") {
        return priorityRank[a.priority] - priorityRank[b.priority];
      }
      // createdAt
      return dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf();
    });

    return list;
  }, [items, search, statusFilter, priorityFilter, sortBy, priorityRank]);

  return (
    <Protected>
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="space-y-6"
      >
        {/* Tiêu đề + stats */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-blue-400 tracking-wide drop-shadow-[0_0_8px_rgba(59,130,246,0.4)]">
            Công việc
          </h2>

          <div className="grid gap-3 md:grid-cols-5">
            <div className="rounded-xl border border-blue-900/40 bg-[#0f172a]/70 px-3 py-2 text-sm">
              <div className="text-xs text-gray-400">Tổng</div>
              <div className="text-lg font-semibold text-gray-100">{stats.total}</div>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm">
              <div className="text-xs text-gray-400">Chưa làm</div>
              <div className="text-lg font-semibold text-slate-100">{stats.todo}</div>
            </div>
            <div className="rounded-xl border border-amber-600/70 bg-amber-950/40 px-3 py-2 text-sm">
              <div className="text-xs text-gray-400">Đang làm</div>
              <div className="text-lg font-semibold text-amber-300">{stats.doing}</div>
            </div>
            <div className="rounded-xl border border-emerald-600/60 bg-emerald-950/40 px-3 py-2 text-sm">
              <div className="text-xs text-gray-400">Hoàn thành</div>
              <div className="text-lg font-semibold text-emerald-300">{stats.done}</div>
            </div>
            <div className="rounded-xl border border-rose-600/60 bg-rose-950/40 px-3 py-2 text-sm">
              <div className="text-xs text-gray-400">Quá hạn</div>
              <div className="text-lg font-semibold text-rose-300">{stats.overdue}</div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Form bên trái */}
          <div className="rounded-2xl border border-blue-900/40 bg-[#0f172a]/70 backdrop-blur-md p-5 shadow-[0_0_25px_-10px_rgba(59,130,246,0.3)]">
            <h3 className="mb-3 text-lg font-medium text-gray-200">
              {editItem ? "Sửa công việc" : "Thêm công việc mới"}
            </h3>

            <TaskForm
              defaultValue={editItem || undefined}
              onSubmit={async (data) => {
                if (editItem) await onUpdate(editItem._id, data);
                else await onCreate(data);
              }}
              onCancel={() => {
                setEditItem(null);
                toast("Đã hủy chỉnh sửa");
              }}
            />
          </div>

          {/* Danh sách bên phải */}
          <div className="rounded-2xl border border-blue-900/40 bg-[#0f172a]/70 backdrop-blur-md p-5 shadow-[0_0_25px_-10px_rgba(59,130,246,0.3)] min-h-[400px]">
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <h3 className="text-lg font-medium text-gray-200">Danh sách công việc</h3>

              {/* Bộ lọc */}
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm theo tiêu đề / mô tả..."
                  className="rounded-lg border border-blue-900/40 bg-[#020617]/70 px-3 py-1.5 text-xs text-gray-100 outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "all" | TaskStatus)
                  }
                  className="rounded-lg border border-blue-900/40 bg-[#020617]/70 px-2 py-1.5 text-xs text-gray-100 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="todo">Chưa làm</option>
                  <option value="doing">Đang làm</option>
                  <option value="done">Hoàn thành</option>
                </select>
                <select
                  value={priorityFilter}
                  onChange={(e) =>
                    setPriorityFilter(e.target.value as "all" | TaskPriority)
                  }
                  className="rounded-lg border border-blue-900/40 bg-[#020617]/70 px-2 py-1.5 text-xs text-gray-100 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Tất cả ưu tiên</option>
                  <option value="low">Thấp</option>
                  <option value="medium">Trung bình</option>
                  <option value="high">Cao</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as "createdAt" | "dueDate" | "priority"
                    )
                  }
                  className="rounded-lg border border-blue-900/40 bg-[#020617]/70 px-2 py-1.5 text-xs text-gray-100 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="createdAt">Mới nhất</option>
                  <option value="dueDate">Gần đến hạn</option>
                  <option value="priority">Ưu tiên cao trước</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="space-y-2 animate-pulse">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-6 bg-white/10 rounded" />
                ))}
              </div>
            ) : err ? (
              <p className="text-red-500">{err}</p>
            ) : processedItems.length === 0 ? (
              <p className="text-gray-500 italic">Không có công việc nào phù hợp</p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-blue-900/30 bg-[#020617]/70 backdrop-blur-sm">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-400 bg-[#0b1220]/80">
                      <th className="p-3 font-medium">Tiêu đề</th>
                      <th className="p-3 font-medium">Trạng thái</th>
                      <th className="p-3 font-medium">Ưu tiên</th>
                      <th className="p-3 font-medium">Hạn</th>
                      <th className="p-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {processedItems.map((t, i) => {
                      const isOverdue =
                        t.dueDate &&
                        t.status !== "done" &&
                        dayjs(t.dueDate).isBefore(today, "day");

                      return (
                        <motion.tr
                          key={t._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.03 }}
                          className={`border-t border-blue-900/40 hover:bg-blue-900/20 transition-colors ${
                            isOverdue ? "bg-rose-950/30" : ""
                          }`}
                        >
                          <td className="p-3 text-gray-200">
                            <div className="font-medium">{t.title}</div>
                            {t.description && (
                              <div className="text-xs text-gray-400 line-clamp-1">
                                {t.description}
                              </div>
                            )}
                          </td>
                          <td className="p-3">
                            <span
                              className={
                                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium " +
                                getStatusBadgeClass(t.status)
                              }
                            >
                              {getStatusLabel(t.status)}
                            </span>
                          </td>
                          <td className={`p-3 font-medium ${getPriorityColor(t.priority)}`}>
                            {getPriorityLabel(t.priority)}
                          </td>
                          <td className="p-3 text-gray-300">
                            {t.dueDate
                              ? dayjs(t.dueDate).format("DD/MM/YYYY")
                              : "-"}
                            {isOverdue && (
                              <span className="ml-2 rounded-full bg-rose-500/20 px-2 py-0.5 text-xs text-rose-300 border border-rose-500/40">
                                Quá hạn
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex justify-end gap-2">
                                {/* Hoàn thành: ẩn nếu quá hạn */}
                                {t.status !== "done" && !isOverdue && (
                                  <button
                                    onClick={() => onMarkDone(t._id)}
                                    className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700 hover:shadow-[0_0_12px_rgba(16,185,129,0.7)] transition-all"
                                  >
                                    Hoàn thành
                                  </button>
                                )}

                                {/* Sửa: ẩn nếu quá hạn */}
                                {!isOverdue && (
                                  <button
                                    onClick={() => setEditItem(t)}
                                    className="rounded bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 hover:shadow-[0_0_12px_rgba(59,130,246,0.7)] transition-all"
                                  >
                                    Sửa
                                  </button>
                                )}

                                {/* Xoá: luôn hiển thị */}
                                <button
                                  onClick={() => onDelete(t._id)}
                                  className="rounded bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700 hover:shadow-[0_0_12px_rgba(248,113,113,0.7)] transition-all"
                                >
                                  Xoá
                                </button>
                              </div>

                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </Protected>
  );
}
