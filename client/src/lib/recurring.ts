import api from "./api";

export type Frequency = "daily" | "weekly" | "monthly" | "yearly";
export type Kind = "income" | "expense";

export interface Recurring {
  _id: string;
  type: Kind;
  amount: number;
  note?: string;
  categoryId: string | { _id: string; name: string; type: Kind };
  frequency: Frequency;
  startDate: string;   
  endDate?: string;    
  nextRun: string;     
  createdAt: string;
  updatedAt: string;
}

export interface RecurringQuery {
  type?: Kind;
  page?: number;
  limit?: number;
}

export interface RecurringUpsert {
  categoryId: string;
  type: Kind;
  amount: number | string; 
  note?: string;
  frequency: Frequency;
  startDate: string;  
  endDate?: string;  
}

export async function listRecurring(params: RecurringQuery = {}) {
  const res = await api.get("/recurring", { params });
  return res.data as { data: Recurring[]; pagination: { page: number; limit: number; total: number; pages: number } };
}

export async function getRecurring(id: string) {
  const res = await api.get(`/recurring/${id}`);
  return res.data as { data: Recurring };
}

export async function createRecurring(payload: RecurringUpsert) {
  const body = { ...payload, amount: Number(payload.amount) };
  (body as any).type = (payload as any).type || (payload as any).kind;
  return (await api.post(`/recurring`, body)).data as { data: Recurring };
}

export async function updateRecurring(id: string, payload: Partial<RecurringUpsert>) {
  const body: any = { ...payload };
  if (body.amount !== undefined) body.amount = Number(body.amount);
  if (body.type === undefined && (payload as any).kind) body.type = (payload as any).kind;
  return (await api.patch(`/recurring/${id}`, body)).data as { data: Recurring };
}

export async function deleteRecurring(id: string) {
  return (await api.delete(`/recurring/${id}`)).data as { data: { ok: true } };
}

export function getCategoryName(it: Recurring): string {
  const c = it.categoryId as any;
  if (c && typeof c === "object" && c.name) return c.name as string;
  return String(it.categoryId ?? "");
}
