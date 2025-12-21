"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Category,
  CategoryKind,
  deleteCategory,
  getKind,
  listCategories,
} from "@/lib/categories";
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
        toast.error("Không thể xoá danh mục đang được sử dụng");
      } else {
        toast.error(msg || "Xoá thất bại");
      }
    }
  }

  const filterBtn = (value: "all" | CategoryKind, label: string) => (
    <button
      onClick={() => setType(value)}
      className={`
        px-4 py-1.5 rounded-full text-sm font-medium transition
        ${
          type === value
            ? "bg-blue-600 text-white shadow-[0_0_12px_rgba(59,130,246,0.6)]"
            : "bg-[#1e293b]/70 text-gray-300 hover:bg-blue-900/30"
        }
      `}
    >
      {label}
    </button>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8"
    >
      {/* HEADER */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-blue-400 tracking-wide">
            Quản lý danh mục
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Danh sách các danh mục thu và chi trong hệ thống
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* FILTER */}
          <div className="flex gap-2">
            {filterBtn("all", "Tất cả")}
            {filterBtn("income", "Thu")}
            {filterBtn("expense", "Chi")}
          </div>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={openCreate}
            className="
              rounded-lg bg-blue-600 px-4 py-2 text-white font-medium
              hover:bg-blue-700
              shadow-[0_0_18px_rgba(59,130,246,0.55)]
              transition
            "
          >
            + Thêm danh mục
          </motion.button>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-blue-900/40 bg-[#0f172a]/70 backdrop-blur-md">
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
                  Chưa có danh mục nào
                </td>
              </tr>
            ) : (
              rows.map((c, i) => (
                <motion.tr
                  key={c._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.025 }}
                  className="
                    border-t border-blue-900/40
                    hover:bg-blue-900/20
                    transition-colors
                  "
                >
                  <td className="p-3 text-gray-200">{c.name}</td>

                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium
                        ${
                          getKind(c) === "income"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-rose-500/15 text-rose-400"
                        }`}
                    >
                      {getKind(c) === "income" ? "Thu" : "Chi"}
                    </span>
                  </td>

                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => openEdit(c)}
                      className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 transition"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(c)}
                      className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700 transition"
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
