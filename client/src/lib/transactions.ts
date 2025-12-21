import api from "./api";

export type TxKind = "income" | "expense";

export type TxCategory =
  | string
  | {
      _id: string;
      name?: string;
      kind?: TxKind;
      type?: TxKind;
      icon?: string;
    };

export interface Transaction {
  _id: string;
  userId?: string;

  kind?: TxKind;
  type?: TxKind;

  amount: number;
  categoryId: TxCategory;
  categoryName?: string;

  date: string;
  note?: string;

  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionUpsert {
  kind?: TxKind;
  type?: TxKind;
  amount: number;
  categoryId?: string;
  date: string;
  note?: string;
}

export interface TxQuery {
  month?: string;
  kind?: TxKind;
  page?: number;
  limit?: number;
  categoryId?: string;
}

/* =========================
 * Helpers
 * ========================= */

function normalizeKind(x?: { kind?: TxKind; type?: TxKind }): TxKind | undefined {
  return (x?.kind as TxKind) ?? (x?.type as TxKind) ?? undefined;
}

function ensureISO(input: string | Date): string {
  if (typeof input === "string") return new Date(input).toISOString();
  return input.toISOString();
}

function unwrapList<T>(res: any): { data: T[] } {
  if (Array.isArray(res?.data)) return { data: res.data as T[] };
  if (Array.isArray(res?.data?.data)) return { data: res.data.data as T[] };
  if (Array.isArray(res)) return { data: res as T[] };
  return { data: [] };
}

function unwrapItem<T>(res: any): { data: T } {
  if (res?.data && !("data" in res.data)) return { data: res.data as T };
  if (res?.data?.data) return { data: res.data.data as T };
  return { data: res as T };
}

/* =========================
 * API: Transactions
 * ========================= */

export async function listTransactions(query: TxQuery) {
  const params: any = { ...query };
  if (query.kind) {
    params.kind = query.kind;
    params.type = query.kind;
  }
  const res = await api.get("/transactions", { params });
  return unwrapList<Transaction>(res);
}

export async function createTransaction(payload: TransactionUpsert) {
  const body: any = {
    amount: Number(payload.amount || 0),
    date: ensureISO(payload.date),
    note: payload.note ?? "",
  };

  const k = normalizeKind(payload);
  if (k) {
    body.kind = k;
    body.type = k;
  }

  if (payload.categoryId) body.categoryId = payload.categoryId;

  const res = await api.post("/transactions", body);
  return unwrapItem<Transaction>(res);
}

export async function updateTransaction(
  id: string,
  payload: TransactionUpsert
) {
  const body: any = { ...payload };

  if (payload.date) body.date = ensureISO(payload.date);

  const k = normalizeKind(payload);
  if (k) {
    body.kind = k;
    body.type = k;
  }

  const res = await api.patch(`/transactions/${id}`, body);
  return unwrapItem<Transaction>(res);
}

export async function deleteTransaction(id: string) {
  const res = await api.delete(`/transactions/${id}`);
  return unwrapItem<{ ok: boolean }>(res);
}

export function txKindOf(
  t: Transaction | TransactionUpsert
): TxKind | undefined {
  return normalizeKind(t as any);
}

/* =========================
 * IMPORT EXCEL
 * ========================= */

export async function importTransactionsExcel(
  file: File,
  allowCreateCategory: boolean = false
) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("allowCreateCategory", String(allowCreateCategory));

  const res = await api.post("/transactions/import", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data;
}

/* =========================
 * DOWNLOAD EXCEL TEMPLATE
 * ========================= */

export async function downloadTransactionTemplate() {
  const res = await api.get("/transactions/template", {
    responseType: "blob",
  });

  const blob = new Blob([res.data], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "mau_import_giao_dich.xlsx";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
