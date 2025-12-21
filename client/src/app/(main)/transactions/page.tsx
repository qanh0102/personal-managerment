"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import dayjs from "dayjs";
import MonthPicker from "@/components/MonthPicker";
import {
  deleteTransaction,
  listTransactions,
  importTransactionsExcel,
  downloadTransactionTemplate,
  Transaction,
} from "@/lib/transactions";
import TransactionForm from "@/components/transactions/TransactionForm";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

type TxKind = "income" | "expense";

export default function TransactionsPage() {
  const [month, setMonth] = useState(dayjs().format("YYYY-MM"));
  const [kind, setKind] = useState<TxKind | "all">("all");

  const [rows, setRows] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  /* ================= IMPORT EXCEL ================= */
  const [openImport, setOpenImport] = useState(false);
  const [importing, setImporting] = useState(false);
  const [missingCategories, setMissingCategories] = useState<any[]>([]);
  const [confirmCreateCat, setConfirmCreateCat] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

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

  async function fetchList() {
    setLoading(true);
    try {
      const res = await listTransactions(query as any);
      setRows(res.data || []);
    } catch {
      toast.error("Tải giao dịch thất bại");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchList();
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
      fetchList();
    } catch {
      toast.error("Xoá thất bại");
    }
  }

  /* ============ IMPORT LOGIC (2 BƯỚC) ============ */
  async function doImport(allowCreateCategory: boolean) {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      toast.error("Vui lòng chọn file Excel");
      return;
    }

    setImporting(true);

    try {
      const res = await importTransactionsExcel(file, allowCreateCategory);
      toast.success(`Import thành công ${res.successCount} giao dịch`);
      setOpenImport(false);
      setConfirmCreateCat(false);
      setMissingCategories([]);
      setSelectedFileName(null);
      fetchList();
    } catch (err: any) {
      if (err?.response?.status === 409) {
        setMissingCategories(err.response.data.missingCategories || []);
        setConfirmCreateCat(true);
      } else {
        toast.error(err?.response?.data?.message || "Import thất bại");
      }
    } finally {
      setImporting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8"
    >
      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-semibold text-blue-400 drop-shadow">
          💸 Quản lý thu / chi
        </h2>
        <p className="text-sm text-gray-400">
          Theo dõi và quản lý các giao dịch tài chính cá nhân
        </p>
      </div>

      {/* TOOLBAR */}
      <div className="flex flex-wrap gap-3 items-center">
        <MonthPicker value={month} onChange={setMonth} />

        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as any)}
          className="rounded-lg bg-[#020617]/70 border border-blue-900/40 px-3 py-2 text-sm text-gray-200"
        >
          <option value="all">Tất cả</option>
          <option value="income">Thu</option>
          <option value="expense">Chi</option>
        </select>

        <button
          onClick={() => setOpenImport(true)}
          className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
        >
          📥 Nhập Excel
        </button>

        <button
          onClick={openCreate}
          className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white"
        >
          + Thêm giao dịch
        </button>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-blue-900/40 bg-[#0f172a]/70">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-[#1e293b]/70 text-gray-300">
            <tr>
              <th className="p-3">Ngày</th>
              <th className="p-3">Loại</th>
              <th className="p-3">Danh mục</th>
              <th className="p-3 text-right">Số tiền</th>
              <th className="p-3">Ghi chú</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-400">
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
              rows.map((tx) => {
                const isIncome = (tx as any).type === "income";
                const txDate = dayjs((tx as any).date);
                const locked = !txDate.isSame(dayjs(), "month");

                return (
                  <tr
                    key={tx._id}
                    className="border-t border-blue-900/40 hover:bg-blue-900/20 transition"
                  >
                    <td className="p-3">
                      {txDate.format("DD/MM/YYYY")}
                    </td>

                    <td className="p-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                          isIncome
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {isIncome ? "↑ Thu" : "↓ Chi"}
                      </span>
                    </td>

                    <td className="p-3 text-gray-200">
                      {(tx as any).categoryName || "-"}
                    </td>

                    <td
                      className={`p-3 text-right font-semibold ${
                        isIncome ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {formatCurrency((tx as any).amount)} đ
                    </td>

                    <td className="p-3 text-gray-400">
                      {(tx as any).note || "-"}
                    </td>

                    <td className="p-3 text-right">
                      {locked ? (
                        <span className="text-xs text-gray-500 italic">
                          🔒 Đã khoá
                        </span>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEdit(tx)}
                            className="rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700"
                          >
                            Sửa
                          </button>
                          <button
                            onClick={() => handleDelete(tx)}
                            className="rounded bg-red-600 px-3 py-1 text-xs text-white hover:bg-red-700"
                          >
                            Xoá
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* IMPORT MODAL */}
      <AnimatePresence>
        {openImport && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-lg rounded-2xl bg-[#0f172a] p-6 space-y-4"
            >
              <h3 className="text-lg font-semibold text-blue-400">
                📥 Nhập giao dịch từ Excel
              </h3>

              <p className="text-sm text-gray-400">
                File gồm: Ngày – Thu/Chi – Danh mục – Số tiền – Ghi chú
              </p>

              <button
                onClick={downloadTransactionTemplate}
                className="text-sm text-blue-400 underline"
              >
                Tải file Excel mẫu
              </button>

              <input
                ref={fileRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) =>
                  setSelectedFileName(e.target.files?.[0]?.name || null)
                }
              />

              {selectedFileName && (
                <p className="text-sm text-emerald-400">
                  📄 Đã chọn: <b>{selectedFileName}</b>
                </p>
              )}

              {missingCategories.length > 0 && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
                  <p className="font-medium mb-1">
                    Danh mục chưa tồn tại:
                  </p>
                  <ul className="list-disc pl-5">
                    {missingCategories.map((c, i) => (
                      <li key={i}>
                        Dòng {c.row}: {c.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {confirmCreateCat && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-300">
                  <p className="font-medium mb-2">
                    Bạn có muốn tạo các danh mục trên và tiếp tục import không?
                  </p>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setConfirmCreateCat(false)}
                      className="px-3 py-1 rounded bg-gray-600 text-white"
                    >
                      Không
                    </button>
                    <button
                      onClick={() => doImport(true)}
                      className="px-3 py-1 rounded bg-emerald-600 text-white"
                    >
                      Có, tạo & import
                    </button>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setOpenImport(false)}
                  className="px-4 py-2 rounded bg-gray-600 text-white"
                >
                  Huỷ
                </button>
                <button
                  onClick={() => doImport(false)}
                  disabled={importing || !selectedFileName}
                  className={`px-4 py-2 rounded text-white ${
                    importing || !selectedFileName
                      ? "bg-gray-600"
                      : "bg-emerald-600"
                  }`}
                >
                  {importing ? "Đang import..." : "Import"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <TransactionForm
        open={openForm}
        initial={editing}
        onClose={() => setOpenForm(false)}
        onSaved={() => {
          setOpenForm(false);
          fetchList();
        }}
      />
    </motion.div>
  );
}
