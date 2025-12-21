export default function Footer() {
  return (
    <footer
      className="
        border-t border-blue-900/40 
        bg-[#0f172a]/80 backdrop-blur-md
        px-4 py-5
        text-center text-sm text-gray-400
      "
    >
      <div className="flex flex-col items-center gap-1">
        {/* Project name */}
        <div className="flex items-center gap-2">
          <span className="text-gray-500">© {new Date().getFullYear()}</span>
          <span
            className="
              font-semibold text-blue-400
              hover:text-blue-300
              transition
            "
          >
            Personal Management
          </span>
        </div>

        {/* Subtitle */}
        <div className="text-xs text-gray-500">
          Personal Finance & Task Management System
        </div>

        {/* Divider */}
        <div className="my-1 h-px w-20 bg-blue-900/40" />

        {/* Academic note */}
        <div className="text-xs text-gray-500">
          Graduation Thesis Project • Built with React, Node.js & MongoDB
        </div>
      </div>
    </footer>
  );
}
