"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { importTransactionsExcel } from "@/lib/transactions";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ImportExcelModal({ open, onClose, onSuccess }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [missingCategories, setMissingCategories] = useState<any[]>([]);

  if (!open) return null;

  async function handleImport(allowCreateCategory = false) {
    if (!file) {
      toast.error("Vui lòng chọn file Excel");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("allowCreateCategory", String(allowCreateCategory));

      const res = await importTransactionsExcel(formData as any);

      toast.success(`Import thành công ${res.successCount} giao dịch`);
      onSuccess();
      onClose();
    } catch (err: any) {
      // Backend trả về thiếu danh mục
      if (err?.response?.status === 409) {
        setMissingCategories(err.response.data.missingCategories || []);
      } else {
        toast.error(err?.response?.data?.message || "Import thất bại");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-[#0f172a] rounded-xl p-6 w-[420px] space-y-4">
        <h3 className="text-lg font-semibold text-blue-400">
          Import giao dịch từ Excel
        </h3>

        <input
          type="file"
          accept=".xlsx"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-gray-300"
        />

        {missingCategories.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/40 p-3 rounded text-sm text-red-300">
            <p className="font-medium mb-2">Thiếu danh mục:</p>
            <ul className="list-disc pl-5">
              {missingCategories.map((c, i) => (
                <li key={i}>
                  Dòng {c.row} – {c.name} ({c.type === "income" ? "Thu" : "Chi"})
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-600 text-white"
            disabled={loading}
          >
            Huỷ
          </button>

          {missingCategories.length > 0 ? (
            <>
              <button
                onClick={() => handleImport(false)}
                className="px-4 py-2 rounded bg-red-600 text-white"
                disabled={loading}
              >
                Không tạo danh mục
              </button>
              <button
                onClick={() => handleImport(true)}
                className="px-4 py-2 rounded bg-blue-600 text-white"
                disabled={loading}
              >
                Tạo danh mục & Import
              </button>
            </>
          ) : (
            <button
              onClick={() => handleImport(false)}
              className="px-4 py-2 rounded bg-blue-600 text-white"
              disabled={loading}
            >
              Import
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
