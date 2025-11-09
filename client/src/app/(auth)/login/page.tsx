"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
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
      const res = await fetch("http://localhost:4000/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({ type: "error", message: data.message || "Đăng nhập thất bại" });
        return;
      }

      setStatus({ type: "success", message: "Đăng nhập thành công ✅" });

      // ⏳ Chờ 1.5 giây rồi chuyển hướng
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch (error) {
      setStatus({ type: "error", message: "Lỗi kết nối tới máy chủ" });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="bg-[#1e293b]/90 p-8 rounded-2xl border border-gray-700 shadow-[0_0_30px_-10px_rgba(59,130,246,0.5)] w-full max-w-md backdrop-blur-md"
    >
      <h2 className="text-2xl font-bold text-center text-white mb-6">Đăng nhập</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          name="email"
          placeholder="Email"
          className="w-full bg-transparent border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 outline-none transition"
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Mật khẩu"
          className="w-full bg-transparent border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 outline-none transition"
          onChange={handleChange}
          required
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 hover:shadow-[0_0_25px_rgba(59,130,246,0.6)] transition-all duration-200"
        >
          Đăng nhập
        </button>
      </form>

      {/* ✅ Hiện thông báo dưới nút đăng nhập */}
      {status.message && (
        <p
          className={`text-center mt-3 text-sm ${
            status.type === "success" ? "text-green-400" : "text-red-400"
          }`}
        >
          {status.message}
        </p>
      )}

      <div className="text-center text-sm mt-5 text-gray-400">
        <Link href="/forgot-password" className="text-blue-400 hover:underline">
          Quên mật khẩu?
        </Link>
        <br />
        Chưa có tài khoản?{" "}
        <Link href="/register" className="text-blue-400 hover:underline">
          Đăng ký ngay
        </Link>
      </div>
    </motion.div>
  );
}
