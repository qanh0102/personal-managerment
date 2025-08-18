"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { me } from "@/lib/auth";

export default function Protected({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await me();               // gọi /auth/me để xác thực cookie
        if (mounted) setOk(true);
      } catch {
        router.replace("/login"); // chưa đăng nhập -> về /login
      }
    })();
    return () => { mounted = false; };
  }, [router]);

  if (!ok) return <div className="text-sm text-gray-400">Đang kiểm tra đăng nhập…</div>;
  return <>{children}</>;
}
