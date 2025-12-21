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

/* ===================== BUDGET USAGE ===================== */

export type BudgetUsageLevel = "SAFE" | "WARNING" | "DANGER";

export type BudgetUsage = {
  budgetId: string;
  categoryId: string;
  categoryName: string;
  limitAmount: number;
  spentAmount: number;
  usedPercent: number;
  level: BudgetUsageLevel;
  message: string;
  advice: string;
};

/* ===================== OVERALL BALANCE ===================== */

export type OverallBalance = {
  totalIncome: number;
  totalExpense: number;
  overallBalance: number;
};

/* ===================== HELPERS ===================== */

function toMonthParam(
  input: string | { month?: string } | { from?: string; to?: string }
) {
  if (typeof input === "string") return { month: input };
  return input || {};
}

/* ===================== REPORT APIS ===================== */

// Tổng thu/chi/balance theo tháng
export async function getSummary(input: string | { month?: string }) {
  const params = toMonthParam(input);
  const res = await api.get("/reports/summary", { params });
  const body = res.data;

  const totals = body?.totals || {
    income: body?.totalIncome || 0,
    expense: body?.totalExpense || 0,
  };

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

// Tổng theo danh mục (pie chart)
export async function getCategorySum(
  input: string | { month?: string; type: TxKind }
) {
  const params =
    typeof input === "string"
      ? { month: input, type: "expense" as TxKind }
      : input;

  const res = await api.get("/reports/category-sum", { params });
  return res.data as {
    data: { categoryName?: string; name?: string; total?: number }[];
  };
}

// Alias cho dashboard đang dùng
export const getOverview = getSummary;
export const getExpenseByCategory = (month: string) =>
  getCategorySum({ month, type: "expense" });
export const getIncomeByCategory = (month: string) =>
  getCategorySum({ month, type: "income" });

/* ===================== SO SÁNH NGÂN SÁCH ===================== */

// GET /reports/budget-usage?month=YYYY-MM
export async function getBudgetUsage(month: string) {
  const res = await api.get("/reports/budget-usage", {
    params: { month },
  });
  return res.data as BudgetUsage[];
}

/* ===================== TỔNG SỐ DƯ (NEW) ===================== */

// GET /reports/overall-balance
export async function getOverallBalance() {
  const res = await api.get("/reports/overall-balance");
  return res.data as OverallBalance;
}
