"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import "dayjs/locale/en";

type Lang = "vi" | "en";
type Dict = Record<string, string>;

const translations: Record<Lang, Dict> = {
  vi: {
    home: "Trang chủ",
    tasks: "Công việc",
    expenses: "Chi tiêu",

    overviewMonth: "Tổng quan tháng",
    totalIncome: "Tổng Thu",
    totalExpense: "Tổng Chi",
    balance: "Số dư",
    income: "Thu",
    expense: "Chi",

    login: "Đăng nhập",
    email: "Email",
    password: "Mật khẩu",
    signingIn: "Đang đăng nhập...",
    redirecting: "Đang chuyển trang…",
    checkingSession: "Đang kiểm tra đăng nhập…",
    logout: "Đăng xuất",

    transactions: "Giao dịch",
    addTransaction: "Thêm giao dịch",
    editTransaction: "Sửa giao dịch",
    kind: "Loại",
    amount: "Số tiền",
    category: "Danh mục",
    date: "Ngày",
    note: "Ghi chú",
    save: "Lưu",
    cancel: "Hủy",
    delete: "Xóa",
    filter: "Bộ lọc",
    all: "Tất cả",
    createSuccess: "Thêm giao dịch thành công",
    updateSuccess: "Cập nhật giao dịch thành công",
    deleteSuccess: "Xóa giao dịch thành công",
    confirmDelete: "Bạn có chắc muốn xóa giao dịch này?",
    empty: "Chưa có dữ liệu.",
  },
  en: {
    home: "Home",
    tasks: "Tasks",
    expenses: "Expenses",

    overviewMonth: "Monthly Overview",
    totalIncome: "Total Income",
    totalExpense: "Total Expense",
    balance: "Balance",
    income: "Income",
    expense: "Expense",

    login: "Login",
    email: "Email",
    password: "Password",
    signingIn: "Signing in...",
    redirecting: "Redirecting…",
    checkingSession: "Checking session…",
    logout: "Logout",

    transactions: "Transactions",
    addTransaction: "Add transaction",
    editTransaction: "Edit transaction",
    kind: "Kind",
    amount: "Amount",
    category: "Category",
    date: "Date",
    note: "Note",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    filter: "Filter",
    all: "All",
    createSuccess: "Transaction created",
    updateSuccess: "Transaction updated",
    deleteSuccess: "Transaction deleted",
    confirmDelete: "Are you sure you want to delete this transaction?",
    empty: "No data yet.",
  },
};

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: keyof typeof translations["vi"]) => string;
};

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("vi");

  // Load từ localStorage lần đầu
  useEffect(() => {
    const saved = (localStorage.getItem("lang") as Lang | null) ?? "vi";
    setLang(saved);
    document.documentElement.setAttribute("lang", saved);
    dayjs.locale(saved);
  }, []);

  // Mỗi lần đổi ngôn ngữ: lưu + cập nhật html + dayjs
  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.setAttribute("lang", lang);
    dayjs.locale(lang);
  }, [lang]);

  const value = useMemo<Ctx>(() => ({
    lang,
    setLang,
    t: (k) => translations[lang][k],
  }), [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useI18n must be used within LanguageProvider");
  return ctx;
}
