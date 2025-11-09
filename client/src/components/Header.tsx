"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { logout } from "@/lib/auth";

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  async function handleLogout() {
    try {
      await logout();
      router.replace("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  }

  const labels = {
    home: "Trang chủ",
    tasks: "Công việc",
    transactions: "Thu/Chi",
    categories: "Danh mục",
    budgets: "Ngân sách",
    recurring: "Định kỳ",
    logout: "Đăng xuất",
  };

  const navDefs = useMemo(
    () => [
      { href: "/", key: "home" },
      { href: "/tasks", key: "tasks" },
      { href: "/transactions", key: "transactions" },
      { href: "/categories", key: "categories" },
      { href: "/budgets", key: "budgets" },
      { href: "/recurring", key: "recurring" },
    ],
    []
  );

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  if (pathname === "/login") {
    return null;
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gray-900/90 backdrop-blur shadow">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold text-gray-100">
          Personal Manager
        </Link>

        <nav className="hidden gap-6 md:flex">
          {navDefs.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "transition text-gray-300 hover:text-indigo-400",
                isActive(item.href) ? "font-semibold text-indigo-400" : "",
              ].join(" ")}
              prefetch={false}
            >
              <span>{labels[item.key as keyof typeof labels]}</span>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-500 px-3 py-1 text-sm font-medium text-white hover:bg-red-600"
          >
            {mounted ? labels.logout : "Đăng xuất"}
          </button>
        </div>
      </div>
    </header>
  );
}
