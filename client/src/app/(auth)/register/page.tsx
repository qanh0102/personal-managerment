"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [status, setStatus] = useState<{ type: "success" | "error" | ""; message: string }>({
    type: "",
    message: "",
  });
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        setStatus({ type: "error", message: data.message || "Đăng ký thất bại" });
        return;
      }

      setStatus({ type: "success", message: "Tạo tài khoản thành công ✅" });

      setTimeout(() => router.push("/login"), 1500);
    } catch (error) {
      setStatus({ type: "error", message: "Lỗi kết nối tới máy chủ" });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="
        bg-[#0f172a]/80 p-8 rounded-2xl w-full max-w-md mx-auto backdrop-blur-xl
        border border-blue-900/50
        shadow-[0_0_35px_-8px_rgba(59,130,246,0.7)]
      "
    >
      <h2
        className="
          text-2xl font-bold text-center text-blue-400 mb-7
          drop-shadow-[0_0_12px_rgba(59,130,246,0.7)]
        "
      >
        Tạo tài khoản mới
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* NAME */}
        <div>
          <label className="text-sm text-gray-300 block mb-1">Họ và tên</label>
          <input
            type="text"
            name="name"
            placeholder="Nhập họ tên"
            className="
              w-full rounded-lg px-4 py-2
              bg-[#0f172a]/60 text-gray-100
              border border-blue-900/40
              outline-none transition-all
              focus:ring-2 focus:ring-blue-500
              hover:border-blue-700
            "
            onChange={handleChange}
            required
          />
        </div>

        {/* EMAIL */}
        <div>
          <label className="text-sm text-gray-300 block mb-1">Email</label>
          <input
            type="email"
            name="email"
            placeholder="Nhập email"
            className="
              w-full rounded-lg px-4 py-2
              bg-[#0f172a]/60 text-gray-100
              border border-blue-900/40
              outline-none transition-all
              focus:ring-2 focus:ring-blue-500
              hover:border-blue-700
            "
            onChange={handleChange}
            required
          />
        </div>

        {/* PASSWORD */}
        <div>
          <label className="text-sm text-gray-300 block mb-1">Mật khẩu</label>
          <input
            type="password"
            name="password"
            placeholder="Tối thiểu 6 ký tự"
            className="
              w-full rounded-lg px-4 py-2
              bg-[#0f172a]/60 text-gray-100
              border border-blue-900/40
              outline-none transition-all
              focus:ring-2 focus:ring-blue-500
              hover:border-blue-700
            "
            onChange={handleChange}
            required
          />
        </div>

        {/* SUBMIT BUTTON */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          className="
            w-full py-2 rounded-lg text-white font-medium
            bg-blue-600 
            hover:bg-blue-700
            hover:shadow-[0_0_25px_rgba(59,130,246,0.8)]
            transition-all duration-200
          "
        >
          Đăng ký
        </motion.button>
      </form>

      {/* STATUS MESSAGE */}
      {status.message && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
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

      <div className="text-center text-sm mt-6 text-gray-400">
        Đã có tài khoản?{" "}
        <Link
          href="/login"
          className="text-blue-400 hover:underline hover:text-blue-300"
        >
          Đăng nhập
        </Link>
      </div>
    </motion.div>
  );
}
