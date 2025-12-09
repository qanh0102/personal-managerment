"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import MonthPicker from "@/components/MonthPicker";
import { deleteTransaction, listTransactions, Transaction } from "@/lib/transactions";
import { listCategories } from "@/lib/categories";
import TransactionForm from "@/components/transactions/TransactionForm";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

type TxKind = "income" | "expense";

export default function TransactionsPage() {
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
      toast.error("Tải danh mục thất bại");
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
        toast.error("Tải dữ liệu thất bại");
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
    return () => cancel();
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
    if (!confirm("Xoá giao dịch này?")) return;
    try {
      await deleteTransaction(tx._id);
      toast.success("Đã xoá");
      fetchList(query, kind);
    } catch {
      toast.error("Xoá thất bại");
    }
  }

  const getCategoryName = (tx: Transaction) => {
    const anyTx = tx as any;
    if (anyTx.categoryName) return anyTx.categoryName;
    const cat = anyTx.categoryId;
    if (cat && typeof cat === "object" && "name" in cat) return (cat as any).name || "-";
    return categoryMap[String(anyTx.categoryId)] || "-";
  };

  const getKindLabel = (tx: Transaction) =>
    ((tx as any).kind ?? (tx as any).type) === "income" ? "Thu" : "Chi";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h2 className="text-xl font-semibold text-blue-400 tracking-wide 
          drop-shadow-[0_0_10px_rgba(59,130,246,0.6)]">
          Giao dịch
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <MonthPicker value={month} onChange={setMonth} />

          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as any)}
            className="rounded-lg bg-[#0b1220]/70 border border-blue-900/40 
                       px-3 py-2 text-gray-200 hover:border-blue-500
                       focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          >
            <option value="all">Tất cả</option>
            <option value="income">Thu</option>
            <option value="expense">Chi</option>
          </select>

          <button
            onClick={openCreate}
            className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-white 
                       font-medium shadow-[0_0_22px_-4px_rgba(59,130,246,0.7)]
                       hover:shadow-[0_0_28px_-2px_rgba(59,130,246,0.9)]
                       transition-all"
          >
            + Thêm giao dịch
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-auto rounded-2xl border border-blue-900/50 
                      bg-[#0f172a]/60 backdrop-blur-xl
                      shadow-[0_0_30px_-10px_rgba(59,130,246,0.5)]">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="text-left text-gray-400 bg-[#1e293b]/70">
              <th className="p-3 font-medium">Ngày</th>
              <th className="p-3 font-medium">Loại</th>
              <th className="p-3 font-medium">Danh mục</th>
              <th className="p-3 text-right font-medium">Số tiền</th>
              <th className="p-3 font-medium">Ghi chú</th>
              <th className="p-3"></th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-400">
                  Đang tải dữ liệu…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-500 italic">
                  Chưa có giao dịch
                </td>
              </tr>
            ) : (
              rows.map((tx, i) => {
                const isIncome = ((tx as any).kind ?? (tx as any).type) === "income";
                return (
                  <motion.tr
                    key={tx._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-t border-blue-900/40 hover:bg-blue-900/20 
                               transition-all"
                  >
                    <td className="p-3 text-gray-200 whitespace-nowrap">
                      {dayjs((tx as any).date).format("DD/MM/YYYY")}
                    </td>

                    <td className="p-3">
                      {isIncome ? (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium 
                                         bg-emerald-500/20 border border-emerald-500/40 
                                         text-emerald-300">
                          Thu
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium 
                                         bg-rose-500/20 border border-rose-500/40 
                                         text-rose-300">
                          Chi
                        </span>
                      )}
                    </td>

                    <td className="p-3 text-gray-200">{getCategoryName(tx)}</td>

                    <td
                      className={`p-3 text-right font-semibold ${
                        isIncome ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {formatCurrency((tx as any).amount)} đ
                    </td>

                    <td className="p-3 text-gray-400">
                      <span className="line-clamp-1">{(tx as any).note || "-"}</span>
                    </td>

                    <td className="p-3 text-right">
                      <button
                        onClick={() => openEdit(tx)}
                        className="mr-2 rounded bg-blue-600 px-3 py-1 text-white text-xs 
                                   hover:bg-blue-700 hover:shadow-[0_0_15px_rgba(59,130,246,0.7)]
                                   transition-all"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(tx)}
                        className="rounded bg-red-600 px-3 py-1 text-white text-xs 
                                   hover:bg-red-700 hover:shadow-[0_0_15px_rgba(248,113,113,0.6)]
                                   transition-all"
                      >
                        Xoá
                      </button>
                    </td>
                  </motion.tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal form */}
      <TransactionForm
        open={openForm}
        initial={editing}
        onClose={() => setOpenForm(false)}
        onSaved={() => {
          setOpenForm(false);
          fetchList(query, kind);
        }}
      />
    </motion.div>
  );
}
