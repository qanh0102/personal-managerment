"use client";
import { useState } from "react";
import { register, login } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      await register(form);
      // đăng ký xong đăng nhập luôn cho nhanh
      await login(form.email, form.password);
      router.replace("/dashboard");
    } catch (e: any) {
      setErr(e?.response?.data?.message || e?.message || "Đăng ký thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-4 rounded-2xl border p-6">
        <h1 className="text-xl font-semibold">Tạo tài khoản</h1>
        {err && <div className="rounded bg-red-100 p-2 text-red-700 text-sm">{err}</div>}
        <div>
          <label className="text-sm">Họ tên</label>
          <input
            className="mt-1 w-full rounded border px-3 py-2 outline-none"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            required
          />
        </div>
        <div>
          <label className="text-sm">Email</label>
          <input
            type="email"
            className="mt-1 w-full rounded border px-3 py-2 outline-none"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            required
          />
        </div>
        <div>
          <label className="text-sm">Mật khẩu</label>
          <input
            type="password"
            className="mt-1 w-full rounded border px-3 py-2 outline-none"
            value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            required
          />
        </div>
        <button disabled={loading} className="w-full rounded bg-black px-4 py-2 text-white disabled:opacity-60">
          {loading ? "Đang tạo..." : "Đăng ký"}
        </button>
        <p className="text-center text-sm text-gray-500">
          Đã có tài khoản? <a href="/login" className="underline">Đăng nhập</a>
        </p>
      </form>
    </div>
  );
}
