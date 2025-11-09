"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const handleChange = (e: any) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const res = await fetch("http://localhost:4000/api/v1/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    alert(data.message);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#1e293b]/90 p-8 rounded-2xl border border-gray-700 shadow-[0_0_30px_-10px_rgba(59,130,246,0.5)] w-full max-w-md backdrop-blur-md"
    >
      <h2 className="text-2xl font-bold text-center text-white mb-6">Tạo tài khoản mới</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" name="name" placeholder="Họ và tên"
          className="w-full bg-transparent border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 outline-none transition"
          onChange={handleChange} required />
        <input type="email" name="email" placeholder="Email"
          className="w-full bg-transparent border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 outline-none transition"
          onChange={handleChange} required />
        <input type="password" name="password" placeholder="Mật khẩu"
          className="w-full bg-transparent border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 outline-none transition"
          onChange={handleChange} required />
        <button type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 hover:shadow-[0_0_25px_rgba(59,130,246,0.6)] transition-all duration-200">
          Đăng ký
        </button>
      </form>

      <div className="text-center text-sm mt-4 text-gray-400">
        Đã có tài khoản?{" "}
        <Link href="/login" className="text-blue-400 hover:underline">Đăng nhập</Link>
      </div>
    </motion.div>
  );
}
