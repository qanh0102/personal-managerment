"use client";

import { useEffect, useState } from "react";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import {
  listRecurring,
  deleteRecurring,
  createRecurring,
  updateRecurring,
  Recurring,
  RecurringUpsert,
  getCategoryName,
} from "@/lib/recurring";

import RecurringForm from "@/components/recurring/RecurringForm";

dayjs.extend(customParseFormat);

const parseDate = (value: any) => {
  const d = dayjs(
    value,
    [
      "YYYY-MM-DDTHH:mm:ssZ",
      "YYYY-MM-DD HH:mm",
      "YYYY-MM-DD",
      "DD/MM/YYYY HH:mm",
      "DD/MM/YYYY",
      "MM/DD/YYYY HH:mm",
      "MM/DD/YYYY",
    ],
    true
  );
  return d.isValid() ? d : dayjs(value);
};

export default function RecurringPage() {
  const [rows, setRows] = useState<Recurring[]>([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Recurring | null>(null);

  async function fetchList() {
    setLoading(true);
    try {
      const r = await listRecurring({ page: 1, limit: 50 });
      setRows(r.data || []);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Tải danh sách thất bại");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchList();
  }, []);

  const handleCreate = async (payload: RecurringUpsert) => {
    await createRecurring(payload);
    toast.success("Đã thêm định kỳ");
    fetchList();
  };

  const handleUpdate = async (payload: RecurringUpsert) => {
    if (!editing) return;
    await updateRecurring(editing._id, payload);
    toast.success("Đã cập nhật định kỳ");
    fetchList();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xoá lịch thu/chi định kỳ?")) return;
    try {
      await deleteRecurring(id);
      toast.success("Đã xoá");
      fetchList();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Xoá thất bại");
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="space-y-6"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-blue-400 tracking-wide drop-shadow-[0_0_10px_rgba(59,130,246,0.7)]">
              ⚙️ Thu / Chi định kỳ
            </h1>
            <p className="text-sm text-gray-400">
              Tự động ghi nhận các khoản thu chi theo chu kỳ
            </p>
          </div>

          <button
            className="
              rounded-lg bg-blue-600 px-4 py-2 text-white font-medium
              hover:bg-blue-700
              shadow-[0_0_20px_-5px_rgba(59,130,246,0.7)]
              hover:shadow-[0_0_28px_-4px_rgba(59,130,246,0.9)]
              transition-all duration-200
            "
            onClick={() => {
              setEditing(null);
              setOpenForm(true);
            }}
          >
            + Thêm định kỳ
          </button>
        </div>

        {/* TABLE */}
        <div
          className="
            overflow-hidden rounded-2xl border border-blue-900/40
            bg-[#0f172a]/70 backdrop-blur-md
            shadow-[0_0_30px_-10px_rgba(59,130,246,0.4)]
          "
        >
          <table className="min-w-full text-sm">
            <thead className="bg-[#1e293b]/70 text-gray-300">
              <tr className="border-b border-blue-900/40">
                <th className="p-3 text-left">Loại</th>
                <th className="p-3 text-left">Danh mục</th>
                <th className="p-3 text-right">Số tiền</th>
                <th className="p-3 text-left">Chu kỳ</th>
                <th className="p-3 text-left">Bắt đầu</th>
                <th className="p-3 text-left">Kết thúc</th>
                <th className="p-3 text-left">Lần chạy kế</th>
                <th className="p-3 text-left">Ghi chú</th>
                <th className="p-3 text-right">Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="p-4 text-center text-gray-400">
                    Đang tải...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-4 text-center text-gray-500 italic">
                    Chưa có lịch định kỳ
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <motion.tr
                    key={r._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.02 }}
                    className="border-t border-blue-900/40 hover:bg-blue-900/20 transition-colors"
                  >
                    {/* TYPE */}
                    <td className="p-3">
                      {r.type === "income" ? (
                        <span className="text-emerald-400 font-medium">
                          ↑ Thu
                        </span>
                      ) : (
                        <span className="text-rose-400 font-medium">
                          ↓ Chi
                        </span>
                      )}
                    </td>

                    {/* CATEGORY */}
                    <td className="p-3 text-gray-200">
                      {getCategoryName(r)}
                    </td>

                    {/* AMOUNT */}
                    <td className="p-3 text-right font-semibold text-blue-300">
                      {Number(r.amount).toLocaleString()}
                    </td>

                    {/* FREQUENCY */}
                    <td className="p-3 text-gray-300 capitalize">
                      {r.frequency}
                    </td>

                    {/* START */}
                    <td className="p-3 text-gray-300">
                      {parseDate(r.startDate).format("DD/MM/YYYY")}
                    </td>

                    {/* END */}
                    <td className="p-3 text-gray-300">
                      {r.endDate
                        ? parseDate(r.endDate).format("DD/MM/YYYY")
                        : "-"}
                    </td>

                    {/* NEXT RUN */}
                    <td className="p-3 text-violet-300 font-medium">
                      {parseDate(r.nextRun).format("DD/MM/YYYY HH:mm")}
                    </td>

                    {/* NOTE */}
                    <td className="p-3 text-gray-400">
                      {r.note || "-"}
                    </td>

                    {/* ACTION */}
                    <td className="p-3 text-right w-[140px]">
                      <div className="flex justify-end gap-2">
                        <button
                          className="
                            min-w-[56px] rounded bg-blue-600 px-3 py-1 text-white
                            hover:bg-blue-700 transition
                          "
                          onClick={() => {
                            setEditing(r);
                            setOpenForm(true);
                          }}
                        >
                          Sửa
                        </button>

                        <button
                          className="
                            min-w-[56px] rounded bg-red-600 px-3 py-1 text-white
                            hover:bg-red-700 transition
                          "
                          onClick={() => handleDelete(r._id)}
                        >
                          Xoá
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* FORM MODAL */}
      {openForm && (
        <RecurringForm
          initial={editing}
          onSubmit={async (payload) => {
            if (editing) await handleUpdate(payload);
            else await handleCreate(payload);
            setOpenForm(false);
            setEditing(null);
          }}
          onCancel={() => {
            setOpenForm(false);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}
