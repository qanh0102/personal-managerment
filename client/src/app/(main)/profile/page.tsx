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
  const [msg, setMsg] = useState<{ type: "success" | "error" | ""; text: string }>({
    type: "",
    text: "",
  });

  // PASSWORD
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState<{ type: "success" | "error" | ""; text: string }>({
    type: "",
    text: "",
  });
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

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim())
      return setMsg({ type: "error", text: "Tên không được để trống" });

    setSaving(true);
    setMsg({ type: "", text: "" });

    try {
      const res = await api.put("/auth/update-name", { name: name.trim() });
      setUser(res.data.user);
      setMsg({ type: "success", text: "Cập nhật tên thành công" });

      // refresh header
      setTimeout(() => router.refresh(), 300);
    } catch {
      setMsg({ type: "error", text: "Lỗi máy chủ" });
    }

    setSaving(false);
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg({ type: "", text: "" });

    if (!currentPw || !newPw)
      return setPwMsg({ type: "error", text: "Vui lòng nhập đầy đủ thông tin" });

    if (newPw.length < 6)
      return setPwMsg({ type: "error", text: "Mật khẩu mới tối thiểu 6 ký tự" });

    setChangingPw(true);

    try {
      await api.put("/auth/change-password", {
        currentPassword: currentPw,
        newPassword: newPw,
      });

      setPwMsg({ type: "success", text: "Đổi mật khẩu thành công" });
      setCurrentPw("");
      setNewPw("");
    } catch (err: any) {
      setPwMsg({
        type: "error",
        text: err?.response?.data?.message || "Lỗi máy chủ",
      });
    }

    setChangingPw(false);
  }

  if (loading)
    return <div className="mt-32 text-center text-gray-400">Đang tải…</div>;

  const avatarLetter = user?.name?.charAt(0)?.toUpperCase() || "U";

  const Badge = ({ type, text }: any) =>
    text ? (
      <div
        className={`text-sm text-center px-3 py-2 rounded-lg
          ${
            type === "success"
              ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/30"
              : "text-rose-400 bg-rose-500/10 border border-rose-500/30"
          }`}
      >
        {text}
      </div>
    ) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto mt-24 space-y-8"
    >
      {/* HEADER */}
      <div
        className="
          rounded-2xl border border-blue-900/40
          bg-[#0f172a]/70 backdrop-blur-md p-6
          shadow-[0_0_30px_-10px_rgba(59,130,246,0.35)]
          flex items-center gap-5
        "
      >
        <div
          className="
            w-16 h-16 rounded-full flex items-center justify-center
            bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500
            text-white text-xl font-semibold
            shadow-[0_0_22px_rgba(167,139,250,0.8)]
          "
        >
          {avatarLetter}
        </div>

        <div>
          <p className="text-lg font-medium text-white">{user?.name}</p>
          <p className="text-sm text-gray-400">{user?.email}</p>
        </div>
      </div>

      {/* CHANGE NAME */}
      <div
        className="
          rounded-2xl border border-blue-900/40
          bg-[#0f172a]/70 backdrop-blur-md p-6
          shadow-[0_0_25px_-10px_rgba(59,130,246,0.3)]
        "
      >
        <h2 className="text-base font-semibold text-blue-400 mb-3">
          Thông tin hiển thị
        </h2>

        <form onSubmit={saveName} className="space-y-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={saving}
            className="
              w-full px-4 py-2 rounded-lg
              bg-[#020617]/60 text-white
              border border-blue-900/40
              focus:ring-2 focus:ring-blue-500 outline-none
            "
          />

          <button
            disabled={saving}
            className="
              w-full py-2 rounded-lg font-medium text-white
              bg-blue-600 hover:bg-blue-700 transition
              disabled:opacity-60
            "
          >
            {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </button>

          <Badge {...msg} />
        </form>
      </div>

      {/* CHANGE PASSWORD */}
      <div
        className="
          rounded-2xl border border-blue-900/40
          bg-[#0f172a]/70 backdrop-blur-md p-6
          shadow-[0_0_25px_-10px_rgba(59,130,246,0.3)]
        "
      >
        <h2 className="text-base font-semibold text-blue-400 mb-3">
          Bảo mật tài khoản
        </h2>

        <form onSubmit={savePassword} className="space-y-4">
          <input
            type="password"
            placeholder="Mật khẩu hiện tại"
            value={currentPw}
            onChange={(e) => setCurrentPw(e.target.value)}
            className="
              w-full px-4 py-2 rounded-lg
              bg-[#020617]/60 text-white
              border border-blue-900/40
              focus:ring-2 focus:ring-rose-500 outline-none
            "
          />

          <input
            type="password"
            placeholder="Mật khẩu mới"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            className="
              w-full px-4 py-2 rounded-lg
              bg-[#020617]/60 text-white
              border border-blue-900/40
              focus:ring-2 focus:ring-rose-500 outline-none
            "
          />

          <button
            disabled={changingPw}
            className="
              w-full py-2 rounded-lg font-medium text-white
              bg-gradient-to-r from-pink-600 to-purple-600
              hover:opacity-90 transition
              disabled:opacity-60
            "
          >
            {changingPw ? "Đang đổi..." : "Đổi mật khẩu"}
          </button>

          <Badge {...pwMsg} />
        </form>
      </div>
    </motion.div>
  );
}
