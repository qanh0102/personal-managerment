export default function TestTailwind() {
  return (
    <div className="min-h-[60vh] grid place-items-center">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
        <h1 className="text-3xl font-bold text-emerald-400">Tailwind v4 + TSX ✅</h1>
        <p className="mt-2 text-sm text-gray-300">Nếu bạn thấy khối này có nền mờ & chữ xanh là OK.</p>
        <button className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 font-medium hover:bg-indigo-500">
          Nút thử
        </button>
      </div>
    </div>
  );
}
