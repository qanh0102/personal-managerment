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

  // LOAD USER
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

  // CLOSE DROPDOWN WHEN CLICK OUTSIDE
  useEffect(() => {
    if (!menuOpen) return;
    function handle(e: any) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [menuOpen]);

  async function onLogout() {
    await logout();
    router.replace("/login");
  }

  // HIDE HEADER ON AUTH PAGES
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset")
  )
    return null;

  // NAV
  const navs = useMemo(
    () => [
      { href: "/", label: "Trang chủ" },
      { href: "/tasks", label: "Công việc" },
      { href: "/transactions", label: "Thu/Chi" },
      { href: "/categories", label: "Danh mục" },
      { href: "/budgets", label: "Ngân sách" },
      { href: "/recurring", label: "Định kỳ" },
    ],
    []
  );

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const letter =
    user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <motion.header
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="
        fixed top-0 left-0 right-0 h-16 z-50
        backdrop-blur-xl bg-[#0f172a]/70
        border-b border-blue-900/40
        shadow-[0_0_35px_-10px_rgba(59,130,246,0.7)]
      "
    >
      <div
        className="
          max-w-7xl mx-auto h-full flex items-center justify-between px-6
        "
      >
        {/* LOGO */}
        <Link
          href="/"
          className="
            text-xl font-bold tracking-wide select-none
            bg-gradient-to-r from-pink-400 via-violet-400 to-blue-400
            bg-clip-text text-transparent 
            drop-shadow-[0_0_12px_rgba(168,85,247,0.9)]
            hover:drop-shadow-[0_0_16px_rgba(168,85,247,1)]
            transition-all duration-200
          "
        >
          Personal Management
        </Link>

        {/* NAV */}
        <nav className="hidden md:flex gap-8">
          {navs.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`
                relative text-sm font-medium px-1 pb-1 transition
                ${
                  isActive(item.href)
                    ? "text-violet-400 drop-shadow-[0_0_8px_rgba(139,92,246,0.7)]"
                    : "text-gray-300 hover:text-violet-300"
                }
              `}
            >
              {item.label}

              {isActive(item.href) && (
                <span
                  className="
                    absolute left-0 right-0 -bottom-1 h-[2px]
                    bg-gradient-to-r from-fuchsia-500 to-violet-400
                    shadow-[0_0_8px_rgba(168,85,247,0.9)]
                    rounded-full
                  "
                />
              )}
            </Link>
          ))}
        </nav>

        {/* USER MENU */}
        <div className="relative" ref={menuRef}>
          <motion.div
            whileHover={{ scale: 1.06, rotate: 2 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setMenuOpen((x) => !x)}
            className="flex items-center gap-3 cursor-pointer select-none"
          >
            {/* Avatar (Letter) */}
            <div
              className="
                w-11 h-11 rounded-full flex items-center justify-center
                bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500
                text-white font-semibold text-lg
                border border-white/10
                shadow-[0_0_22px_rgba(167,139,250,0.9)]
              "
            >
              {letter}
            </div>

            <p className="text-gray-200 text-sm font-medium">
              Hi,{" "}
              <span className="text-pink-400 font-semibold">
                {user?.name}
              </span>
            </p>
          </motion.div>

          {/* DROPDOWN */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.95 }}
                transition={{ duration: 0.16 }}
                className="
                  absolute right-0 mt-3 w-52 rounded-xl overflow-hidden
                  bg-[#1e1b4b]/90 backdrop-blur-xl
                  border border-violet-600/40
                  shadow-[0_0_25px_rgba(167,139,250,0.55)]
                "
              >
                <Link
                  href="/profile"
                  className="
                    block px-4 py-3 text-sm text-gray-100 
                    hover:bg-violet-600/30 transition
                  "
                >
                  👤 Hồ sơ cá nhân
                </Link>

                <button
                  onClick={onLogout}
                  className="
                    w-full text-left px-4 py-3 text-sm text-red-400
                    hover:bg-red-600/25 transition
                  "
                >
                  🔓 Đăng xuất
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.header>
  );
}
