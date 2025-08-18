"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { me } from "@/lib/auth";
import { useI18n } from "@/contexts/LanguageContext";

export default function Home() {
  const router = useRouter();
  const { t } = useI18n();
  useEffect(() => {
    (async () => { try { await me(); router.replace("/dashboard"); } catch { router.replace("/login"); } })();
  }, [router]);
  return <div className="text-sm text-gray-400">{t("redirecting")}</div>;
}
