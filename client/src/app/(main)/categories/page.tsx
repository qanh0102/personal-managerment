"use client";

import { useEffect, useMemo, useState } from "react";
import { Category, CategoryKind, deleteCategory, getKind, listCategories } from "@/lib/categories";
import CategoryForm from "@/components/categories/CategoryForm";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

export default function CategoriesPage() {
  const [type, setType] = useState<"all" | CategoryKind>("expense");
  const [rows, setRows] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const query = useMemo(() => (type === "all" ? {} : { type }), [type]);

  async function fetchList() {
    setLoading(true);
    try {
      const data = await listCategories(query);
      setRows(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchList();
  }, [type]);

  function openCreate() {
    setEditing(null);
    setOpenForm(true);
  }

  function openEdit(c: Category) {
    setEditing(c);
    setOpenForm(true);
  }

  async function handleDelete(c: Category) {
    if (!confirm("Xoá danh mục này?")) return;
    try {
      await deleteCategory(c._id);
      toast.success("Đã xoá danh mục");
      fetchList();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "";
      if (/in use|used|dang duoc dung|đang được dùng/i.test(msg)) {
        toast.error("Không thể xoá danh mục đang được dùng");
      } else {
        toast.error(msg || "Xoá thất bại");
      }
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h2 className="text-xl font-semibold text-blue-400 tracking-wide 
                       drop-shadow-[0_0_12px_rgba(59,130,246,0.6)]">
          📂 Danh mục thu / chi
        </h2>

        <div className="flex items-center gap-3">
          {/* Bộ lọc loại */}
          <select
            value={type}
            onChange={(e) => setType(e.target.value as any)}
            className="
              rounded-lg bg-[#1e293b]/80 border border-blue-900/40 px-3 py-2 text-gray-200 
              focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
              shadow-[0_0_10px_rgba(59,130,246,0.25)] 
              hover:shadow-[0_0_14px_rgba(59,130,246,0.35)]
              transition-all duration-200
            "
          >
            <option value="all">Tất cả</option>
            <option value="income">Thu</option>
            <option value="expense">Chi</option>
          </select>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={openCreate}
            className="
              rounded-lg bg-blue-600 px-4 py-2 text-white font-medium
              shadow-[0_0_20px_-5px_rgba(59,130,246,0.6)]
              hover:bg-blue-700 hover:shadow-[0_0_28px_-4px_rgba(59,130,246,0.8)]
              transition-all duration-200
            "
          >
            + Thêm danh mục
          </motion.button>
        </div>
      </div>

      {/* Table */}
      <div
        className="
          overflow-hidden rounded-2xl border border-blue-900/40 
          bg-[#0f172a]/70 backdrop-blur-md
          shadow-[0_0_30px_-10px_rgba(59,130,246,0.35)]
          transition-all duration-300
        "
      >
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 bg-[#1e293b]/70 border-b border-blue-900/40">
              <th className="p-3 font-medium">Tên danh mục</th>
              <th className="p-3 font-medium">Loại</th>
              <th className="p-3"></th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="p-4 text-center text-gray-400">
                  Đang tải dữ liệu…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-4 text-center text-gray-500 italic">
                  Không có danh mục nào
                </td>
              </tr>
            ) : (
              rows.map((c, i) => (
                <motion.tr
                  key={c._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="
                    border-t border-blue-900/40 
                    hover:bg-blue-900/20 
                    transition-colors cursor-pointer
                  "
                >
                  <td className="p-3 text-gray-200">{c.name}</td>

                  <td
                    className={`
                      p-3 font-medium 
                      ${getKind(c) === "income"
                        ? "text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.6)]"
                        : "text-rose-400 drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]"}
                    `}
                  >
                    {getKind(c) === "income" ? "Thu" : "Chi"}
                  </td>

                  <td className="p-3 text-right">
                    <button
                      onClick={() => openEdit(c)}
                      className="
                        mr-2 rounded bg-blue-600 px-3 py-1 text-white 
                        hover:bg-blue-700 transition-all 
                        hover:shadow-[0_0_15px_rgba(59,130,246,0.6)]
                      "
                    >
                      Sửa
                    </button>

                    <button
                      onClick={() => handleDelete(c)}
                      className="
                        rounded bg-red-600 px-3 py-1 text-white 
                        hover:bg-red-700 transition-all
                        hover:shadow-[0_0_15px_rgba(239,68,68,0.6)]
                      "
                    >
                      Xoá
                    </button>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <CategoryForm
        open={openForm}
        initial={editing}
        onClose={() => setOpenForm(false)}
        onSaved={fetchList}
      />
    </motion.div>
  );
}
