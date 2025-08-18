"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/auth";
import { useI18n } from "@/contexts/LanguageContext";

export default function LoginPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [email, setEmail] = useState("test@example.com");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true); setErr("");
    try { await login(email, password); router.replace("/dashboard"); }
    catch (e: any) { setErr(e?.response?.data?.message || t("login")); }
    finally { setLoading(false); }
  }

  return (
    <div className="mx-auto mt-24 max-w-md rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl">
      <h2 className="mb-4 text-lg font-semibold">{t("login")}</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="mb-1 block text-sm text-gray-300">{t("email")}</label>
          <input className="w-full rounded-lg bg-white/10 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                 value={email} onChange={e=>setEmail(e.target.value)} type="email" required />
        </div>
        <div>
          <label className="mb-1 block text-sm text-gray-300">{t("password")}</label>
          <input className="w-full rounded-lg bg-white/10 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                 value={password} onChange={e=>setPassword(e.target.value)} type="password" required />
        </div>
        {err && <p className="text-sm text-red-400">{err}</p>}
        <button disabled={loading}
                className="w-full rounded-xl bg-indigo-600 px-4 py-2 font-medium hover:bg-indigo-500 disabled:opacity-50">
          {loading ? t("signingIn") : t("login")}
        </button>
      </form>
    </div>
  );
}
