// src/lib/debts.ts

const API_URL = "http://localhost:4000";

export type DebtType = "loan" | "installment";

export interface DebtPayload {
  type: DebtType;
  title: string;
  totalAmount: number;
  months: number;
  startDate: string;
  note?: string;
}

export interface Debt {
  _id: string;
  type: DebtType;
  title: string;
  totalAmount: number;
  months: number;
  startDate: string;
  note?: string;
  createdAt: string;
}

// ================================
// TẠO KHOẢN VAY / TRẢ GÓP
// ================================
export async function createDebt(payload: DebtPayload) {
  const res = await fetch(`${API_URL}/debts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Create debt failed");
  }

  return res.json();
}

// ================================
// LẤY DANH SÁCH KHOẢN VAY
// ================================
export async function listDebts(): Promise<Debt[]> {
  const res = await fetch(`${API_URL}/debts`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Fetch debts failed");
  }

  return res.json();
}

// ================================
// XOÁ KHOẢN VAY
// ================================
export async function deleteDebt(id: string) {
  const res = await fetch(`${API_URL}/debts/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Delete debt failed");
  }

  return res.json();
}
