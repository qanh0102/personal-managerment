export default function Footer() {
  return (
    <footer className="border-t border-blue-900/40 bg-[#0f172a]/80 backdrop-blur-md py-4 text-center text-sm text-gray-400">
      © {new Date().getFullYear()}{" "}
      <span className="text-blue-400 font-medium hover:text-blue-300 transition">
        Personal Management
      </span>
      . All rights reserved.
    </footer>
  );
}
