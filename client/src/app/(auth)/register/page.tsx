"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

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
      const res = await fetch("http://localhost:4000/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.message || "Đăng ký không thành công.",
        });
        return;
      }

      setStatus({
        type: "success",
        message: "Tạo tài khoản thành công. Đang chuyển hướng…",
      });

      setTimeout(() => router.push("/login"), 1200);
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
        Tạo tài khoản
      </h2>
      <p className="text-center text-sm text-gray-400 mb-6">
        Đăng ký để bắt đầu quản lý cá nhân
      </p>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* NAME */}
        <div>
          <label className="text-sm text-gray-300 block mb-1">Họ và tên</label>
          <input
            type="text"
            name="name"
            placeholder="Nguyễn Văn A"
            value={form.name}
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
            placeholder="Tối thiểu 6 ký tự"
            value={form.password}
            onChange={handleChange}
            disabled={loading}
            minLength={6}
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
          <p className="mt-1 text-xs text-gray-500">
            Mật khẩu phải có ít nhất 6 ký tự.
          </p>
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
          {loading ? "Đang tạo tài khoản..." : "Đăng ký"}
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
      <div className="text-center text-sm mt-6 text-gray-400">
        Đã có tài khoản?{" "}
        <Link
          href="/login"
          className="text-blue-400 hover:text-blue-300 transition"
        >
          Đăng nhập
        </Link>
      </div>
    </motion.div>
  );
}
