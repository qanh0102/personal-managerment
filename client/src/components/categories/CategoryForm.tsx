"use client";
import { useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { Category, CategoryKind, createCategory, getKind, updateCategory } from "@/lib/categories";

const schema = z.object({
  name: z.string().min(1, "Required"),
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
      onSaved();
      onClose();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Error";
      toast.error(msg);
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/90 p-4 shadow-xl backdrop-blur dark:bg-gray-900/90">
        <h3 className="mb-3 text-lg font-semibold">
          {initial ? "Sửa danh mục" : "Thêm danh mục"}
        </h3>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          {/* Loại Thu/Chi */}
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Loại">
                <button
                  type="button"
                  role="radio"
                  aria-checked={field.value === "income"}
                  onClick={() => field.onChange("income")}
                  className={`flex items-center justify-center rounded-lg border p-2 transition
                    ${
                      field.value === "income"
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                        : "border-white/10 bg-white/5 hover:bg-white/10"
                    }`}
                >
                  Thu
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={field.value === "expense"}
                  onClick={() => field.onChange("expense")}
                  className={`flex items-center justify-center rounded-lg border p-2 transition
                    ${
                      field.value === "expense"
                        ? "border-rose-500 bg-rose-500/10 text-rose-300"
                        : "border-white/10 bg-white/5 hover:bg-white/10"
                    }`}
                >
                  Chi
                </button>
              </div>
            )}
          />

          {/* Tên danh mục */}
          <div>
            <label className="mb-1 block text-sm text-gray-400">Tên</label>
            <input
              {...register("name")}
              className="w-full rounded-lg bg-white/10 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Tên"
            />
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 hover:bg-white/10"
            >
              Hủy
            </button>
            <button
              disabled={loading || isSubmitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
