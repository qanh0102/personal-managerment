"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { me } from "@/lib/auth";
import api from "@/lib/api";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // UPDATE NAME
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  // PASSWORD
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [changingPw, setChangingPw] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res: any = await me();
        setUser(res.user);
        setName(res.user?.name || "");
      } catch {}
      setLoading(false);
    })();
  }, []);

  async function saveName(e: any) {
    e.preventDefault();
    if (!name.trim()) return setMsg("Tên không được để trống");

    setSaving(true);
    setMsg("");

    try {
      const res = await api.put("/auth/update-name", { name: name.trim() });
      setUser(res.data.user);
      setMsg("Cập nhật thành công!");

      // ✨ Refresh toàn bộ trang → Header update ngay
      setTimeout(() => router.refresh(), 300);
    } catch {
      setMsg("Lỗi server");
    }

    setSaving(false);
  }

  async function savePassword(e: any) {
    e.preventDefault();
    setPwMsg("");

    if (!currentPw || !newPw) return setPwMsg("Điền đủ thông tin");
    if (newPw.length < 6) return setPwMsg("Mật khẩu mới ≥ 6 ký tự");

    setChangingPw(true);

    try {
      await api.put("/auth/change-password", {
        currentPassword: currentPw,
        newPassword: newPw,
      });

      setPwMsg("Đổi mật khẩu thành công!");
      setCurrentPw("");
      setNewPw("");
    } catch (err: any) {
      setPwMsg(err?.response?.data?.message || "Lỗi server");
    }

    setChangingPw(false);
  }

  if (loading)
    return <div className="mt-32 text-center text-gray-400">Đang tải...</div>;

  const avatarLetter = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="
        max-w-xl mx-auto mt-28 p-8
        rounded-2xl bg-white/5 backdrop-blur-2xl
        border border-white/10
        shadow-[0_0_20px_rgba(255,255,255,0.05)]
      "
    >
      <h1 className="text-center text-2xl font-semibold text-white mb-8">
        Hồ sơ cá nhân
      </h1>

      {/* USER CARD */}
      <div
        className="
          flex items-center gap-4 p-4 rounded-xl mb-10
          bg-white/5 border border-white/10
        "
      >
        <div
          className="
            w-14 h-14 rounded-full flex items-center justify-center
            text-lg font-semibold text-white
            bg-gradient-to-br from-pink-500 to-indigo-500
            shadow-[0_0_18px_rgba(167,139,250,0.7)]
          "
        >
          {avatarLetter}
        </div>

        <div>
          <p className="text-base font-medium text-white">{user?.name}</p>
          <p className="text-gray-400 text-sm">{user?.email}</p>
        </div>
      </div>

      {/* CHANGE NAME */}
      <div className="mb-10">
        <h2 className="text-white text-base font-medium mb-2">
          Đổi tên hiển thị
        </h2>

        <form onSubmit={saveName} className="space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="
              w-full px-4 py-2 rounded-lg
              bg-white/5 text-white
              border border-white/10
              focus:ring-2 focus:ring-blue-400 outline-none
            "
          />

          <button
            disabled={saving}
            className="
              w-full py-2 rounded-lg text-white font-medium
              bg-gradient-to-r from-blue-600 to-violet-600
              hover:opacity-90 transition disabled:opacity-50
            "
          >
            {saving ? "Đang lưu..." : "Lưu tên"}
          </button>

          {msg && <p className="text-center text-blue-300 text-sm">{msg}</p>}
        </form>
      </div>

      {/* CHANGE PASSWORD */}
      <div>
        <h2 className="text-white text-base font-medium mb-2">
          Đổi mật khẩu
        </h2>

        <form onSubmit={savePassword} className="space-y-3">
          <input
            type="password"
            placeholder="Mật khẩu hiện tại"
            value={currentPw}
            onChange={(e) => setCurrentPw(e.target.value)}
            className="
              w-full px-4 py-2 rounded-lg bg-white/5 text-white
              border border-white/10 focus:ring-2 focus:ring-pink-400
            "
          />

          <input
            type="password"
            placeholder="Mật khẩu mới"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            className="
              w-full px-4 py-2 rounded-lg bg-white/5 text-white
              border border-white/10 focus:ring-2 focus:ring-pink-400
            "
          />

          <button
            disabled={changingPw}
            className="
              w-full py-2 rounded-lg text-white font-medium
              bg-gradient-to-r from-pink-600 to-purple-600
              hover:opacity-90 transition disabled:opacity-50
            "
          >
            {changingPw ? "Đang đổi..." : "Đổi mật khẩu"}
          </button>

          {pwMsg && (
            <p className="text-center text-pink-300 text-sm">{pwMsg}</p>
          )}
        </form>
      </div>
    </motion.div>
  );
}
