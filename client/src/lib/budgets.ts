import api from "./api";

export type BudgetPeriod = "weekly" | "monthly" | "yearly";

export interface Budget {
  _id: string;
  userId: string;
  categoryId:
    | string
    | { _id: string; name: string; kind?: "income" | "expense"; icon?: string };
  categoryName?: string;
  limitAmount: number;
  period: BudgetPeriod;
  startMonth: string; // YYYY-MM
  createdAt?: string;
  updatedAt?: string;
}

export interface BudgetUpsert {
  categoryId: string;
  limitAmount: number;
  period: BudgetPeriod;
  startMonth: string; // YYYY-MM
}

export interface BudgetListQuery {
  month?: string;      // YYYY-MM
  categoryId?: string;
  page?: number;
  limit?: number;
}

export async function listBudgets(params: BudgetListQuery) {
  const res = await api.get<{ data: Budget[]; meta?: any }>("/budgets", {
    params,
  });
  return res.data; // { data, meta? }
}

export async function createBudget(payload: BudgetUpsert) {
  const res = await api.post<{ data: Budget }>("/budgets", payload);
  return res.data.data;
}

export async function updateBudget(
  id: string,
  payload: Partial<BudgetUpsert>
) {
  const res = await api.patch<{ data: Budget }>(`/budgets/${id}`, payload);
  return res.data.data;
}

export async function deleteBudget(id: string) {
  const res = await api.delete<{ data: { ok: boolean } }>(`/budgets/${id}`);
  return res.data.data;
}
