"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | "";
    message: string;
  }>({ type: "", message: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const res = await fetch(
        "http://localhost:4000/api/v1/auth/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.message || "Không thể gửi email, vui lòng thử lại.",
        });
        return;
      }

      setStatus({
        type: "success",
        message:
          "Liên kết đặt lại mật khẩu đã được gửi. Vui lòng kiểm tra email của bạn.",
      });
      setEmail("");
    } catch {
      setStatus({
        type: "error",
        message: "Không thể kết nối tới máy chủ.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="
        w-full max-w-md mx-auto p-8 rounded-2xl
        backdrop-blur-xl bg-[#0b1220]/85
        border border-blue-900/40
        shadow-[0_0_32px_-6px_rgba(59,130,246,0.6)]
      "
    >
      {/* TITLE */}
      <h2 className="text-2xl font-semibold text-center text-blue-400 mb-2">
        Quên mật khẩu
      </h2>
      <p className="text-center text-sm text-gray-400 mb-6">
        Nhập email đã đăng ký. Chúng tôi sẽ gửi liên kết để đặt lại mật khẩu.
      </p>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="text-sm text-gray-300 block mb-1">
            Địa chỉ email
          </label>
          <input
            type="email"
            placeholder="email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            required
            className="
              w-full rounded-lg px-4 py-2
              bg-[#0f172a]/60 text-gray-100
              border border-blue-900/40
              outline-none transition
              focus:ring-2 focus:ring-blue-500
              disabled:opacity-60
            "
          />
        </div>

        <motion.button
          type="submit"
          whileTap={{ scale: 0.97 }}
          disabled={loading}
          className="
            w-full py-2 rounded-lg font-medium text-white
            bg-blue-600 hover:bg-blue-700
            transition
            disabled:opacity-60
            disabled:cursor-not-allowed
          "
        >
          {loading ? "Đang gửi..." : "Gửi liên kết đặt lại mật khẩu"}
        </motion.button>
      </form>

      {/* STATUS MESSAGE */}
      <AnimatePresence>
        {status.message && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mt-4 text-center text-sm rounded-lg px-3 py-2
              ${
                status.type === "success"
                  ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/30"
                  : "text-red-400 bg-red-500/10 border border-red-500/30"
              }`}
          >
            {status.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* FOOTER ACTION */}
      <div className="mt-6 text-center text-sm text-gray-400">
        <Link
          href="/login"
          className="text-blue-400 hover:text-blue-300 transition"
        >
          ← Quay lại đăng nhập
        </Link>
      </div>
    </motion.div>
  );
}
