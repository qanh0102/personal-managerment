"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import MonthPicker from "@/components/MonthPicker";
import { useI18n } from "@/contexts/LanguageContext";
import { deleteTransaction, listTransactions, Transaction } from "@/lib/transactions";
import { listCategories } from "@/lib/categories";
import TransactionForm from "@/components/transactions/TransactionForm";
import toast from "react-hot-toast";

type TxKind = "income" | "expense";

export default function TransactionsPage() {
  const { t } = useI18n();

  const [month, setMonth] = useState(dayjs().format("YYYY-MM"));
  const [kind, setKind] = useState<TxKind | "all">("all");

  const [rows, setRows] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const [categoryMap, setCategoryMap] = useState<Record<string, string>>({});

  const query = useMemo(
    () => ({
      month,
      kind: kind === "all" ? undefined : kind,
      page: 1,
      limit: 20,
    }),
    [month, kind]
  );

  const formatCurrency = (n: number | string | undefined) =>
    new Intl.NumberFormat("vi-VN").format(Number(n || 0));

  async function loadCategories(currentKind: TxKind | "all") {
    try {
      if (currentKind === "all") {
        const [inc, exp] = await Promise.all([
          listCategories({ type: "income" }),
          listCategories({ type: "expense" }),
        ]);
        const map: Record<string, string> = {};
        [...inc, ...exp].forEach((c) => (map[c._id] = c.name));
        return map;
      } else {
        const cats = await listCategories({ type: currentKind });
        const map: Record<string, string> = {};
        cats.forEach((c) => (map[c._id] = c.name));
        return map;
      }
    } catch (e) {
      toast.error(t("loadCategoriesFailed") || "Tải danh mục thất bại");
      return {};
    }
  }

  async function fetchList(currentQuery: typeof query, currentKind: TxKind | "all") {
    setLoading(true);
    let alive = true;

    const run = async () => {
      try {
        const [txRes, catMap] = await Promise.all([
          listTransactions(currentQuery as any),
          loadCategories(currentKind),
        ]);
        if (!alive) return;

        const data = (txRes as any)?.data ?? (txRes as any) ?? [];
        setRows(data);
        setCategoryMap(catMap);
      } catch (e: any) {
        if (!alive) return;
        console.error(e);
        toast.error(t("loadFailed") || "Tải dữ liệu thất bại");
        setRows([]);
      } finally {
        if (alive) setLoading(false);
      }
    };

    await run();
    return () => {
      alive = false;
    };
  }

  useEffect(() => {
    let cancel = () => {};
    (async () => {
      cancel = (await fetchList(query, kind)) || (() => {});
    })();
    return () => {
      cancel();
    };
  }, [month, kind]);

  function openCreate() {
    setEditing(null);
    setOpenForm(true);
  }

  function openEdit(tx: Transaction) {
    setEditing(tx);
    setOpenForm(true);
  }

  async function handleDelete(tx: Transaction) {
    if (!confirm(t("confirmDelete") || "Xoá giao dịch này?")) return;
    try {
      await deleteTransaction(tx._id);
      toast.success(t("deleteSuccess") || "Đã xoá");
      fetchList(query, kind);
    } catch (e) {
      console.error(e);
      toast.error(t("deleteFailed") || "Xoá thất bại");
    }
  }

  const getCategoryName = (tx: Transaction) => {
    const anyTx = tx as any;
    if (anyTx.categoryName) return anyTx.categoryName;

    const cat = anyTx.categoryId;
    if (cat && typeof cat === "object" && "name" in cat) {
      return (cat as any).name || "-";
    }
    return categoryMap[String(anyTx.categoryId)] || "-";
  };

  const getKindLabel = (tx: Transaction) =>
    ((tx as any).kind ?? (tx as any).type) === "income" ? t("income") : t("expense");

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-3 md:p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-lg font-semibold">{t("transactions")}</h2>

          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <div className="text-sm text-gray-400">{t("filter")}:</div>

            <div className="flex items-center gap-2">
              <MonthPicker value={month} onChange={setMonth} />
            </div>

            <div className="inline-flex overflow-hidden rounded-lg border border-white/10">
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as any)}
                className="bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">{t("all")}</option>
                <option value="income">{t("income")}</option>
                <option value="expense">{t("expense")}</option>
              </select>
            </div>

            <button
              onClick={openCreate}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 active:translate-y-px"
            >
              {t("addTransaction")}
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-auto rounded-2xl border border-white/10 bg-white/5">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="sticky top-0 z-10 bg-black/10 backdrop-blur">
            <tr className="text-left text-gray-300">
              <th className="p-3 font-medium">{t("date")}</th>
              <th className="p-3 font-medium">{t("kind")}</th>
              <th className="p-3 font-medium">{t("category")}</th>
              <th className="p-3 text-right font-medium">{t("amount")}</th>
              <th className="p-3 font-medium">{t("note")}</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={`sk-${i}`} className="border-t border-white/10 animate-pulse">
                  <td className="p-3">
                    <div className="h-3 w-20 rounded bg-white/10" />
                  </td>
                  <td className="p-3">
                    <div className="h-3 w-16 rounded bg-white/10" />
                  </td>
                  <td className="p-3">
                    <div className="h-3 w-32 rounded bg-white/10" />
                  </td>
                  <td className="p-3 text-right">
                    <div className="ml-auto h-3 w-24 rounded bg-white/10" />
                  </td>
                  <td className="p-3">
                    <div className="h-3 w-40 rounded bg-white/10" />
                  </td>
                  <td className="p-3 text-right">
                    <div className="ml-auto h-8 w-24 rounded bg-white/10" />
                  </td>
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td className="p-6" colSpan={6}>
                  <div className="flex flex-col items-center justify-center gap-2 text-center">
                    <div className="text-base font-medium">{t("empty")}</div>
                    <button
                      onClick={openCreate}
                      className="mt-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500"
                    >
                      {t("addTransaction")}
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((tx, idx) => {
                const isIncome = ((tx as any).kind ?? (tx as any).type) === "income";
                return (
                  <tr
                    key={tx._id}
                    className={`border-t border-white/10 ${idx % 2 === 0 ? "bg-white/[0.02]" : ""} hover:bg-white/[0.06]`}
                  >
                    <td className="p-3 whitespace-nowrap">
                      {dayjs((tx as any).date).format("DD/MM/YYYY")}
                    </td>
                    <td className="p-3 whitespace-nowrap">{getKindLabel(tx)}</td>
                    <td className="p-3">{getCategoryName(tx)}</td>
                    <td
                      className={`p-3 text-right font-semibold ${
                        isIncome ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {formatCurrency((tx as any).amount)}
                    </td>
                    <td className="p-3">
                      <span className="line-clamp-1">{(tx as any).note || "-"}</span>
                    </td>
                    <td className="p-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(tx)}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
                        >
                          {t("editTransaction")}
                        </button>
                        <button
                          onClick={() => handleDelete(tx)}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-500"
                        >
                          {t("delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <TransactionForm
        open={openForm}
        initial={editing}
        onClose={() => setOpenForm(false)}
        onSaved={() => {
          setOpenForm(false);
          fetchList(query, kind);
        }}
      />
    </div>
  );
}
 