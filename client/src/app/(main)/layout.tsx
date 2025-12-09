import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#0f172a] text-gray-100">
      <Header />

      <main className="flex-1 container mx-auto px-6 py-10 pt-20 scroll-pt-20">
        {children}
      </main>

      <Footer />
    </div>
  );
}
