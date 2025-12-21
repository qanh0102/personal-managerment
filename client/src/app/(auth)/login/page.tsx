"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | "";
    message: string;
  }>({ type: "", message: "" });

  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const res = await fetch("http://localhost:4000/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.message || "Email hoặc mật khẩu không đúng.",
        });
        return;
      }

      setStatus({
        type: "success",
        message: "Đăng nhập thành công. Đang chuyển hướng…",
      });

      setTimeout(() => router.push("/dashboard"), 1200);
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
      initial={{ opacity: 0, scale: 0.94, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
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
        Đăng nhập
      </h2>
      <p className="text-center text-sm text-gray-400 mb-6">
        Đăng nhập để tiếp tục sử dụng hệ thống
      </p>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* EMAIL */}
        <div>
          <label className="text-sm text-gray-300 block mb-1">Email</label>
          <input
            type="email"
            name="email"
            placeholder="email@example.com"
            value={form.email}
            onChange={handleChange}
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

        {/* PASSWORD */}
        <div>
          <label className="text-sm text-gray-300 block mb-1">Mật khẩu</label>
          <input
            type="password"
            name="password"
            placeholder="Nhập mật khẩu"
            value={form.password}
            onChange={handleChange}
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

        {/* SUBMIT */}
        <motion.button
          type="submit"
          whileTap={{ scale: 0.97 }}
          disabled={loading}
          className="
            w-full py-2 rounded-lg font-medium text-white
            bg-blue-600 hover:bg-blue-700
            transition
            disabled:opacity-60 disabled:cursor-not-allowed
          "
        >
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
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

      {/* LINKS */}
      <div className="text-center text-sm mt-6 text-gray-400 space-y-1">
        <Link
          href="/forgot-password"
          className="text-blue-400 hover:text-blue-300 transition"
        >
          Quên mật khẩu?
        </Link>
        <div>
          Chưa có tài khoản?{" "}
          <Link
            href="/register"
            className="text-blue-400 hover:text-blue-300 transition"
          >
            Đăng ký ngay
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
