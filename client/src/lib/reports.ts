import api from "./api";

export type TxKind = "income" | "expense";
export type Granularity = "day" | "month";

export type LinePoint = {
  date: string;     
  income: number;
  expense: number;
};

export type Summary = {
  totalIncome: number;
  totalExpense: number;
  balance: number;
};

export type CategorySlice = {
  categoryId?: string;
  categoryName?: string;
  name?: string;
  total?: number;
  amount?: number;
};

/* Helper */
function toMonthParam(input: string | { month?: string } | { from?: string; to?: string }) {
  if (typeof input === "string") return { month: input };
  return input || {};
}

// Tổng thu/chi/balance theo tháng
export async function getSummary(input: string | { month?: string }) {
  const params = toMonthParam(input);
  const res = await api.get("/reports/summary", { params });
  const body = res.data;

  const totals = body?.totals || { income: body?.totalIncome || 0, expense: body?.totalExpense || 0 };
  return {
    totals,
    balance: body?.balance ?? 0,
    totalIncome: totals.income ?? 0,
    totalExpense: totals.expense ?? 0,
  } as Summary & { totals: { income: number; expense: number } };
}

// Dòng tiền theo ngày/tháng
export async function getFlow(params: {
  from: string; // YYYY-MM-DD
  to: string;   // YYYY-MM-DD
  granularity: Granularity;
}) {
  const res = await api.get("/reports/flow", { params });
  return res.data as {
    incomeSeries: { date: string; total: number }[];
    expenseSeries: { date: string; total: number }[];
  };
}

// Tổng theo danh mục (pie chart) theo tháng
export async function getCategorySum(input: string | { month?: string; type: TxKind }) {
  const params = typeof input === "string" ? { month: input, type: "expense" as TxKind } : input;
  const res = await api.get("/reports/category-sum", { params });
  return res.data as { data: { categoryName?: string; name?: string; total?: number }[] };
}

export const getOverview = getSummary;
export const getExpenseByCategory = (month: string) =>
  getCategorySum({ month, type: "expense" });
export const getIncomeByCategory = (month: string) =>
  getCategorySum({ month, type: "income" });
