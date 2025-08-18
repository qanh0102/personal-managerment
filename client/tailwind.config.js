/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",                 // ✅ Dùng class .dark để bật/tắt theme
  content: [
    "./src/app/**/*.{ts,tsx,js,jsx}",
    "./src/components/**/*.{ts,tsx,js,jsx}"
  ],
  theme: { extend: {} },
  plugins: []
};

const config = {
  darkMode: "class", // ✅ quan trọng
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
export default config;
