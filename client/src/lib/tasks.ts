import api from "./api";

// Trạng thái công việc
// overdue: công việc đã quá hạn
export type TaskStatus = "todo" | "doing" | "done" | "overdue";

// Mức độ ưu tiên
export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskCreate {
  title: string;
  description?: string;
  status?: TaskStatus;      // mặc định server: 'todo'
  priority?: TaskPriority; // mặc định server: 'medium'
  dueDate?: string;        // ISO
  tags?: string[];
}

// Lấy danh sách công việc
export async function listTasks(params?: {
  q?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  page?: number;
  limit?: number;
}) {
  const res = await api.get<{ data: Task[]; meta?: any }>("/tasks", { params });
  return res.data.data || [];
}

// Lấy chi tiết công việc
export async function getTaskById(id: string) {
  const res = await api.get<{ data: Task }>(`/tasks/${id}`);
  return res.data.data;
}

// Tạo mới công việc
export async function createTask(payload: TaskCreate) {
  const res = await api.post<{ data: Task }>("/tasks", payload);
  return res.data.data;
}

// Cập nhật công việc
export async function updateTask(id: string, payload: Partial<TaskCreate>) {
  const res = await api.patch<{ data: Task }>(`/tasks/${id}`, payload);
  return res.data.data;
}

// Cập nhật nhanh trạng thái công việc
export async function updateTaskStatus(id: string, status: TaskStatus) {
  const res = await api.patch<{ data: Task }>(`/tasks/${id}/status`, { status });
  return res.data.data;
}

// Xoá công việc
export async function deleteTask(id: string) {
  const res = await api.delete<{ data: { ok: boolean } }>(`/tasks/${id}`);
  return res.data.data;
}
