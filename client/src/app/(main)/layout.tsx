import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col pt-16">
      <Header />
      <main className="container mx-auto flex-1 px-4 py-6">{children}</main>
      <Footer />
    </div>
  );
}
