"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/contexts/LanguageContext";
import { logout } from "@/lib/auth";

export default function Header() {
  const { lang, setLang, t } = useI18n();
  const isVI = lang === "vi";

  const router = useRouter();
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  async function handleLogout() {
    try {
      await logout();
      router.replace("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  }

  const defaultLabels = {
    home: "Trang chủ",
    tasks: "Công việc",
    transactions: "Thu/Chi",
    budgets: "Ngân sách",
    recurring: "Định kỳ",
    reports: "Báo cáo",
    logout: "Đăng xuất",
  };

  const labels = mounted
    ? {
        home: t("home") || defaultLabels.home,
        tasks: t("tasks") || defaultLabels.tasks,
        transactions: t("transactions") || t("expenses") || defaultLabels.transactions,
        budgets: t("budgets") || defaultLabels.budgets,
        recurring: t("recurring") || defaultLabels.recurring,
        reports: t("reports") || defaultLabels.reports,
        logout: t("logout") || defaultLabels.logout,
      }
    : defaultLabels;

  const nav = useMemo(
    () => [
      { href: "/",             label: labels.home },
      { href: "/tasks",        label: labels.tasks },
      { href: "/transactions", label: labels.transactions },
      { href: "/budgets",      label: labels.budgets },
      { href: "/recurring",    label: labels.recurring },
      { href: "/reports",      label: labels.reports },
    ],
    [labels]
  );

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gray-900/90 backdrop-blur shadow">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold text-gray-100">
          Personal Manager
        </Link>

        <nav className="hidden gap-6 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "transition text-gray-300 hover:text-indigo-400",
                isActive(item.href) ? "font-semibold text-indigo-400" : "",
              ].join(" ")}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setLang(isVI ? "en" : "vi")}
            className="relative inline-flex h-8 w-16 items-center rounded-full border border-gray-700 bg-gray-800 p-1 transition hover:border-indigo-400"
            aria-label="Toggle language"
            title={isVI ? "Switch to English" : "Chuyển sang Tiếng Việt"}
          >
            <span className="absolute left-2 text-xs text-gray-200">VI</span>
            <span className="absolute right-2 text-xs text-gray-200">EN</span>
            <span
              className={`absolute h-6 w-6 rounded-full bg-white shadow transition-all duration-300 ${
                isVI ? "translate-x-0" : "translate-x-8"
              }`}
              style={{ left: 4 }}
            />
          </button>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-500 px-3 py-1 text-sm font-medium text-white hover:bg-red-600"
          >
            <span suppressHydrationWarning>
              {mounted ? labels.logout : defaultLabels.logout}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
