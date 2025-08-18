export default function Footer() {
  return (
    <footer className="border-t bg-gray-50 py-4 text-center text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
      © {new Date().getFullYear()} Personal Manager. All rights reserved.
    </footer>
  );
}
