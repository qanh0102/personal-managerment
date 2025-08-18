import api from "./api";

export interface SummaryDto {
  totals: { income: number; expense: number };
  balance: number;
  topExpenses: { categoryName: string; total: number }[];
}

export interface FlowPoint { date: string; total: number }
export interface FlowDto { incomeSeries: FlowPoint[]; expenseSeries: FlowPoint[] }

export async function getSummary(month: string): Promise<SummaryDto> {
  const res = await api.get<{
    totals: { income: number; expense: number };
    balance: number;
    topExpenses: { categoryName: string; total: number }[];
  }>("/reports/summary", { params: { month } });

  return {
    totals: res.data.totals || { income: 0, expense: 0 },
    balance: res.data.balance ?? 0,
    topExpenses: res.data.topExpenses || [],
  };
}

export async function getFlow(params: {
  from?: string;
  to?: string;
  granularity?: "day" | "month";
  month?: string; 
}): Promise<FlowDto> {
  const res = await api.get<{
    incomeSeries: FlowPoint[];
    expenseSeries: FlowPoint[];
  }>("/reports/flow", { params });

  return {
    incomeSeries: res.data?.incomeSeries || [],
    expenseSeries: res.data?.expenseSeries || [],
  };
}

export async function getExpenseByCategory(month: string) {
  const res = await api.get<{ data: { categoryId: string; categoryName: string; total: number }[] }>(
    "/reports/category-sum",
    { params: { month, type: "expense" } }
  );
  return res.data.data || [];
}
