"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

import {
  Category,
  CategoryKind,
  createCategory,
  getKind,
  updateCategory,
} from "@/lib/categories";

const schema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên danh mục"),
  type: z.enum(["income", "expense"]),
});
type FormValues = z.infer<typeof schema>;

export default function CategoryForm({
  open,
  initial,
  onClose,
  onSaved,
}: {
  open: boolean;
  initial?: Category | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false); // ✅ Hiệu ứng lưu thành công

  const defaultValues: FormValues = useMemo(
    () => ({
      name: initial?.name ?? "",
      type: (getKind(initial) ?? "expense") as CategoryKind,
    }),
    [initial]
  );

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  useEffect(() => {
    if (open) reset(defaultValues);
  }, [open, defaultValues, reset]);

  // Đóng form bằng phím ESC
  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  async function onSubmit(values: FormValues) {
    try {
      setLoading(true);
      if (initial?._id) {
        await updateCategory(initial._id, values);
        toast.success("Cập nhật danh mục thành công");
      } else {
        await createCategory(values);
        toast.success("Tạo danh mục thành công");
      }

      // ✅ Hiệu ứng “save thành công”
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onSaved();
        onClose();
      }, 450);
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Lỗi khi lưu";
      toast.error(msg);
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full max-w-md rounded-2xl border bg-[#1e293b]/90 p-5 shadow-2xl"
            initial={{ scale: 0.9, opacity: 0, y: 10 }}
            animate={{
              scale: saved ? 0.97 : 1,
              opacity: 1,
              y: 0,
              borderColor: saved ? "#22c55e" : "rgba(30,64,175,0.6)",
              boxShadow: saved
                ? "0 0 25px rgba(34,197,94,0.65)"
                : "0 0 25px rgba(59,130,246,0.3)",
            }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* Header */}
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-blue-400">
                {initial ? "Sửa danh mục" : "Thêm danh mục"}
              </h3>
              <button
                onClick={onClose}
                className="rounded px-3 py-1 text-sm text-gray-300 hover:bg-white/10"
                disabled={loading}
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Loại Thu / Chi */}
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <div className="grid grid-cols-2 gap-2" role="radiogroup">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={field.value === "income"}
                      onClick={() => field.onChange("income")}
                      className={`rounded-lg border p-2 transition text-sm font-medium
                        ${
                          field.value === "income"
                            ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                            : "border-blue-900/40 bg-[#0f172a]/70 hover:bg-blue-900/30 text-gray-200"
                        }`}
                    >
                      Thu
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={field.value === "expense"}
                      onClick={() => field.onChange("expense")}
                      className={`rounded-lg border p-2 transition text-sm font-medium
                        ${
                          field.value === "expense"
                            ? "border-rose-500 bg-rose-500/10 text-rose-300"
                            : "border-blue-900/40 bg-[#0f172a]/70 hover:bg-blue-900/30 text-gray-200"
                        }`}
                    >
                      Chi
                    </button>
                  </div>
                )}
              />

              {/* Tên danh mục */}
              <div>
                <label className="mb-1 block text-sm text-gray-300">Tên danh mục</label>
                <input
                  {...register("name")}
                  className="w-full rounded-lg border border-blue-900/40 bg-[#0f172a]/70 px-3 py-2 text-gray-100 outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Nhập tên danh mục..."
                  disabled={loading}
                />
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-blue-900/40 px-4 py-2 text-gray-200 hover:bg-blue-900/30 transition disabled:opacity-60"
                  disabled={loading}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 transition disabled:opacity-60"
                  disabled={loading || isSubmitting}
                >
                  {loading
                    ? initial
                      ? "Đang lưu..."
                      : "Đang tạo..."
                    : "Lưu"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
