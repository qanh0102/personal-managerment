"use client";
import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/contexts/LanguageContext";
import { Category, CategoryKind, deleteCategory, getKind, listCategories } from "@/lib/categories";
import CategoryForm from "@/components/categories/CategoryForm";
import toast from "react-hot-toast";

export default function CategoriesPage() {
  const { t } = useI18n();

  const [type, setType] = useState<CategoryKind>("expense"); // mặc định Chi
  const [rows, setRows] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const query = useMemo(() => ({ type }), [type]);

  async function fetchList() {
    setLoading(true);
    try {
      const data = await listCategories(query);
      setRows(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchList(); }, [type]); // eslint-disable-line

  function openCreate() { setEditing(null); setOpenForm(true); }
  function openEdit(c: Category) { setEditing(c); setOpenForm(true); }

  async function handleDelete(c: Category) {
    if (!confirm(t("confirmDelete"))) return;
    try {
      await deleteCategory(c._id);
      toast.success(t("deleteCategorySuccess"));
      fetchList();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "";
      // Nếu server trả lỗi “đang được dùng” thì hiển thị rõ ràng
      if (/in use|used|dang duoc dung|đang được dùng/i.test(msg)) {
        toast.error(t("cannotDeleteCategoryInUse"));
      } else {
        toast.error(msg || "Delete failed");
      }
    }
  }

  return (
    <div className="space-y-4">
      {/* Header + Filter + Add */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h2 className="text-lg font-semibold">{t("categories")}</h2>
        <div className="flex items-center gap-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as CategoryKind)}
            className="rounded-lg bg-white/10 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="income">{t("income")}</option>
            <option value="expense">{t("expense")}</option>
          </select>

          <button onClick={openCreate}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500">
            {t("addCategory")}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/10 bg-white/5">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400">
              <th className="p-3">{t("name")}</th>
              <th className="p-3">{t("type")}</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="p-3" colSpan={3}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="p-3" colSpan={3}>{t("empty")}</td></tr>
            ) : rows.map((c) => (
              <tr key={c._id} className="border-t border-white/10">
                <td className="p-3">{c.name}</td>
                <td className="p-3">{getKind(c) === "income" ? t("income") : t("expense")}</td>
                <td className="p-3 text-right">
                  <button onClick={() => openEdit(c)}
                          className="mr-2 rounded bg-indigo-600 px-2 py-1 text-white hover:bg-indigo-500">
                    {t("editCategory")}
                  </button>
                  <button onClick={() => handleDelete(c)}
                          className="rounded bg-red-600 px-2 py-1 text-white hover:bg-red-500">
                    {t("delete")}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      <CategoryForm
        open={openForm}
        initial={editing}
        onClose={() => setOpenForm(false)}
        onSaved={fetchList}
      />
    </div>
  );
}
