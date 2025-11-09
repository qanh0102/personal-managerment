"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { me } from "@/lib/auth";

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    (async () => {
      try { await me(); router.replace("/dashboard"); }
      catch { router.replace("/login"); }
    })();
  }, [router]);
  return <div className="text-sm text-gray-400">Đang chuyển trang…</div>;
}
