export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center overflow-hidden relative bg-[#0f172a]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.18)_0%,transparent_70%)]" />
      <div className="z-10 w-full max-w-md px-6">{children}</div>
    </div>
  );
}
