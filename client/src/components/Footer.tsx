export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-transparent py-4 text-center text-sm text-gray-400">
      © {new Date().getFullYear()} Personal Manager. All rights reserved.
    </footer>
  );
}
