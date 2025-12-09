"use client";
import { motion } from "framer-motion";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error" | ""; message: string }>({
    type: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    try {
      const res = await fetch("http://localhost:4000/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.message || "Không thể gửi email, thử lại sau.",
        });
        return;
      }

      setStatus({
        type: "success",
        message: "Liên kết đặt lại mật khẩu đã được gửi ✅",
      });

      setTimeout(() => setStatus({ type: "", message: "" }), 4000);
    } catch (error) {
      setStatus({ type: "error", message: "Lỗi kết nối tới máy chủ" });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="
        w-full max-w-md mx-auto p-8 rounded-2xl backdrop-blur-md
        border border-blue-900/40 bg-[#0f172a]/80
        shadow-[0_0_30px_-5px_rgba(59,130,246,0.6)]
      "
    >
      {/* TITLE */}
      <h2
        className="
          text-2xl font-bold text-center text-blue-400 mb-6
          drop-shadow-[0_0_12px_rgba(59,130,246,0.7)]
        "
      >
        Quên mật khẩu
      </h2>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="text-sm text-gray-300 block mb-1">Email</label>
          <input
            type="email"
            placeholder="Nhập email của bạn"
            className="
              w-full rounded-lg px-4 py-2 bg-[#0f172a]/60
              border border-blue-900/40 text-gray-100
              outline-none transition
              focus:ring-2 focus:ring-blue-500 focus:border-blue-500
              hover:border-blue-700
            "
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <motion.button
          type="submit"
          whileTap={{ scale: 0.97 }}
          className="
            w-full py-2 rounded-lg text-white font-medium
            bg-blue-600 
            hover:bg-blue-700
            hover:shadow-[0_0_25px_rgba(59,130,246,0.8)]
            transition-all duration-200
          "
        >
          Gửi liên kết đặt lại mật khẩu
        </motion.button>
      </form>

      {/* STATUS */}
      {status.message && (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-center mt-4 text-sm ${
            status.type === "success"
              ? "text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.6)]"
              : "text-red-400 drop-shadow-[0_0_6px_rgba(239,68,68,0.6)]"
          }`}
        >
          {status.message}
        </motion.p>
      )}
    </motion.div>
  );
}
