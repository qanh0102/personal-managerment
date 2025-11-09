"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const router = useRouter();
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const res = await fetch(`http://localhost:4000/api/v1/auth/reset-password/${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    alert(data.message);
    if (data.message.includes("thành công")) router.push("/login");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#1e293b]/90 p-8 rounded-2xl border border-gray-700 shadow-[0_0_30px_-10px_rgba(59,130,246,0.5)] w-full max-w-md backdrop-blur-md"
    >
      <h2 className="text-2xl font-bold text-center text-white mb-6">Đặt lại mật khẩu</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          placeholder="Nhập mật khẩu mới"
          className="w-full bg-transparent border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 outline-none transition"
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 hover:shadow-[0_0_25px_rgba(59,130,246,0.6)] transition-all duration-200"
        >
          Xác nhận
        </button>
      </form>
    </motion.div>
  );
}
