import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Personal Management",
  description: "Quản lý công việc & chi tiêu cá nhân",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-zinc-900 text-zinc-100">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
