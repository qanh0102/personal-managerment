import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Personal Management",
  description: "Quản lý công việc & chi tiêu cá nhân",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="dark" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-zinc-900 text-zinc-100 pt-16">
        <LanguageProvider>
          <Header />
          <main className="container mx-auto flex-1 px-4 py-6">{children}</main>
          <Footer />
          <Toaster position="top-right" />
        </LanguageProvider>
      </body>
    </html>
  );
}
