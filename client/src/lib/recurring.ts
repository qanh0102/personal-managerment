import api from "./api";

export type Frequency = "daily" | "weekly" | "monthly" | "yearly";

export interface Recurring {
  _id: string;
  userId: string;
  title: string;
  type: "income" | "expense";
  amount: number;
  startDate: string;
  frequency: Frequency;
  createdAt: string;
  updatedAt: string;
}

export interface RecurringUpsert {
  title: string;
  type: "income" | "expense";
  amount: number;
  startDate: string; // ISO
  frequency: Frequency;
}

export async function listRecurring(): Promise<Recurring[]> {
  const res = await api.get<{ data: Recurring[] }>("/recurring");
  return res.data.data || [];
}

export async function createRecurring(payload: RecurringUpsert) {
  const res = await api.post("/recurring", payload);
  return res.data;
}

export async function updateRecurring(id: string, payload: RecurringUpsert) {
  const res = await api.put(`/recurring/${id}`, payload);
  return res.data;
}

export async function deleteRecurring(id: string) {
  const res = await api.delete(`/recurring/${id}`);
  return res.data;
}
