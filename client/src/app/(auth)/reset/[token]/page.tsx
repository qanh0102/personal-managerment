"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error" | ""; message: string }>({
    type: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    try {
      const res = await fetch(`http://localhost:4000/api/v1/auth/reset-password/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.message || "Không thể đặt lại mật khẩu, thử lại sau.",
        });
        return;
      }

      setStatus({ type: "success", message: "Đặt lại mật khẩu thành công ✅" });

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
        Đặt lại mật khẩu
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Password input */}
        <div>
          <label className="text-sm text-gray-300 block mb-1">Mật khẩu mới</label>
          <input
            type="password"
            placeholder="Nhập mật khẩu mới"
            className="
              w-full rounded-lg px-4 py-2
              bg-[#0f172a]/60 text-gray-100
              border border-blue-900/40
              outline-none transition-all
              focus:ring-2 focus:ring-blue-500
              hover:border-blue-700
            "
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {/* Button */}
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
          Xác nhận
        </motion.button>
      </form>

      {/* Status message */}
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
    </motion.div>
  );
}
