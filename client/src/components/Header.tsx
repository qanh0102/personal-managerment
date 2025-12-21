"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useState, useRef } from "react";
import { logout, me } from "@/lib/auth";
import { motion, AnimatePresence } from "framer-motion";

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  /* =======================
     LOAD USER
  ======================= */
  useEffect(() => {
    (async () => {
      try {
        const res = await me();
        setUser((res as any)?.user || null);
      } catch {
        setUser(null);
      }
    })();
  }, []);

  /* =======================
     CLOSE DROPDOWN ON OUTSIDE CLICK
  ======================= */
  useEffect(() => {
    if (!menuOpen) return;
    const handle = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [menuOpen]);

  async function onLogout() {
    await logout();
    router.replace("/login");
  }

  /* =======================
     HIDE HEADER ON AUTH PAGES
  ======================= */
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset")
  ) {
    return null;
  }

  /* =======================
     NAV CONFIG
  ======================= */
  const navs = useMemo(
    () => [
      { href: "/", label: "Trang chủ" },
      { href: "/tasks", label: "Công việc" },
      { href: "/transactions", label: "Thu / Chi" },
      { href: "/categories", label: "Danh mục" },
      { href: "/budgets", label: "Ngân sách" },
      { href: "/recurring", label: "Định kỳ" },
      { href: "/debts", label: "Khoản vay" },
    ],
    []
  );

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const letter = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="
        fixed top-0 left-0 right-0 z-50 h-16
        backdrop-blur-xl bg-[#0b1220]/80
        border-b border-blue-900/40
        shadow-[0_0_30px_-12px_rgba(59,130,246,0.6)]
      "
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6">
        {/* LOGO */}
        <Link
          href="/"
          className="
            text-lg font-semibold tracking-wide select-none
            bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400
            bg-clip-text text-transparent
            hover:brightness-110 transition
          "
        >
          Personal Management
        </Link>

        {/* NAV (DESKTOP) */}
        <nav className="hidden md:flex items-center gap-6">
          {navs.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`
                relative text-sm font-medium transition
                ${
                  isActive(item.href)
                    ? "text-blue-400"
                    : "text-gray-300 hover:text-blue-300"
                }
              `}
            >
              {item.label}
              {isActive(item.href) && (
                <span
                  className="
                    absolute -bottom-2 left-0 right-0 mx-auto h-[2px] w-6
                    rounded-full bg-blue-500
                  "
                />
              )}
            </Link>
          ))}
        </nav>

        {/* USER MENU */}
        <div className="relative" ref={menuRef}>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setMenuOpen((x) => !x)}
            className="
              flex items-center gap-3 rounded-full
              px-2 py-1 hover:bg-white/5 transition
            "
          >
            {/* Avatar */}
            <div
              className="
                flex h-10 w-10 items-center justify-center rounded-full
                bg-gradient-to-br from-indigo-500 to-violet-500
                text-white font-semibold
                shadow-[0_0_18px_rgba(99,102,241,0.6)]
              "
            >
              {letter}
            </div>

            <span className="hidden sm:block text-sm text-gray-200">
              {user?.name}
            </span>
          </motion.button>

          {/* DROPDOWN */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="
                  absolute right-0 mt-3 w-52 overflow-hidden rounded-xl
                  bg-[#0f172a]/95 backdrop-blur-xl
                  border border-blue-900/40
                  shadow-[0_0_24px_rgba(59,130,246,0.45)]
                "
              >
                <Link
                  href="/profile"
                  className="
                    block px-4 py-3 text-sm text-gray-100
                    hover:bg-blue-600/20 transition
                  "
                >
                  Hồ sơ cá nhân
                </Link>

                <button
                  onClick={onLogout}
                  className="
                    w-full text-left px-4 py-3 text-sm text-red-400
                    hover:bg-red-600/20 transition
                  "
                >
                  Đăng xuất
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.header>
  );
}
