"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import DebtForm from "@/components/debts/DebtForm";
import DebtList from "@/components/debts/DebtList";

export default function DebtsPage() {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-3xl mx-auto space-y-8"
    >
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-semibold text-blue-400 tracking-wide">
          Quản lý vay nợ / trả góp
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Theo dõi các khoản vay, trả góp và tiến độ thanh toán theo thời gian
        </p>
      </div>

      {/* CREATE FORM */}
      <div
        className="
          rounded-2xl border border-blue-900/40
          bg-[#0f172a]/70 backdrop-blur-md p-5
          shadow-[0_0_30px_-10px_rgba(59,130,246,0.35)]
        "
      >
        <h2 className="mb-3 text-base font-semibold text-gray-200">
          Thêm khoản vay / trả góp
        </h2>

        <DebtForm onCreated={() => setReloadKey((k) => k + 1)} />
      </div>

      {/* LIST */}
      <div
        className="
          rounded-2xl border border-blue-900/40
          bg-[#0f172a]/70 backdrop-blur-md p-5
          shadow-[0_0_30px_-10px_rgba(59,130,246,0.35)]
        "
      >
        <h2 className="mb-3 text-base font-semibold text-gray-200">
          Danh sách khoản vay
        </h2>

        <DebtList reloadKey={reloadKey} />
      </div>
    </motion.div>
  );
}
