"use client";
import dayjs from "dayjs";
import { useI18n } from "@/contexts/LanguageContext";

export default function MonthPicker({
  value,                 
  onChange, 
  className = "",
}: {
  value: string;
  onChange: (next: string) => void;
  className?: string;
}) {
  const { lang } = useI18n();
  const label = dayjs(value + "-01").format("MMMM YYYY");

  return (
    <div className={`relative inline-block ${className}`}>
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base">
        {label}
      </span>
      <input
        type="month"
        lang={lang}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg bg-white/10 px-3 py-1 outline-none focus:ring-2 focus:ring-indigo-500
                   text-transparent caret-transparent selection:bg-transparent [color-scheme:dark]"
        style={{ paddingLeft: "12px", width: "190px" }}
      />
    </div>
  );
}
