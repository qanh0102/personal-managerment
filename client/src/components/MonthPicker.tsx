"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import { createPortal } from "react-dom";

export default function MonthPicker({
  value,
  onChange,
  className = "",
  labelFormat = "MMMM YYYY",
}: {
  value: string;
  onChange: (next: string) => void;
  className?: string;
  labelFormat?: string;
}) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState<number>(dayjs(value + "-01").year());
  const [pos, setPos] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 288,
  });

  const btnRef = useRef<HTMLButtonElement | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setYear(dayjs(value + "-01").year());
  }, [value]);

  
  const computePosition = () => {
    if (!btnRef.current || typeof window === "undefined") return;
    const rect = btnRef.current.getBoundingClientRect();
    const popupWidth = 288; 
    const gap = 8;

    let left = rect.left; 
    const rightOverflow = rect.left + popupWidth > window.innerWidth - 4;
    if (rightOverflow) left = Math.max(4, window.innerWidth - popupWidth - 4);

    const top = Math.min(
      rect.bottom + gap,
      Math.max(4, window.innerHeight - 320) 
    );

    setPos({ top, left, width: popupWidth });
  };

  useLayoutEffect(() => {
    if (!open) return;
    computePosition();

    const onResize = () => computePosition();
    const onScroll = () => computePosition();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      const t = e.target as Node;
      if (popRef.current?.contains(t) || btnRef.current?.contains(t)) return;
      setOpen(false);
    };
    window.addEventListener("mousedown", onClickOutside);
    return () => window.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const label = dayjs(value + "-01").format(labelFormat);

  function selectMonth(mIndex: number) {
    const next = dayjs().year(year).month(mIndex).date(1).format("YYYY-MM");
    onChange(next);
    setOpen(false);
  }

  const panel = (
    <div
      ref={popRef}
      role="dialog"
      style={{
        position: "fixed",
        top: pos.top,
        left: pos.left,
        width: pos.width,
      }}
      className="z-[9999] rounded-xl border border-white/10 bg-zinc-900/95 p-3 shadow-2xl backdrop-blur"
    >
      {/* Header năm */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <button
          onClick={() => setYear((y) => y - 1)}
          className="rounded-md px-2 py-1 text-sm text-zinc-200 hover:bg-white/10"
        >
          ‹
        </button>
        <div className="select-none text-sm font-semibold text-zinc-100">{year}</div>
        <button
          onClick={() => setYear((y) => y + 1)}
          className="rounded-md px-2 py-1 text-sm text-zinc-200 hover:bg-white/10"
        >
          ›
        </button>
      </div>

      {/* Lưới tháng */}
      <div className="mt-3 grid grid-cols-4 gap-2">
        {months.map((m, idx) => {
          const isSelected =
            dayjs(value + "-01").year() === year &&
            dayjs(value + "-01").month() === idx;
          return (
            <button
              key={m}
              onClick={() => selectMonth(idx)}
              className={[
                "rounded-lg px-2 py-2 text-sm",
                isSelected
                  ? "bg-indigo-600 text-white"
                  : "bg-white/5 text-zinc-200 hover:bg-white/10",
              ].join(" ")}
            >
              {m}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-sm">
        <button
          onClick={() => setOpen(false)}
          className="rounded-md px-2 py-1 text-zinc-300 hover:bg-white/10"
        >
          Đóng
        </button>
        <div className="space-x-2">
          <button
            onClick={() => {
              const now = dayjs();
              setYear(now.year());
              onChange(now.format("YYYY-MM"));
              setOpen(false);
            }}
            className="rounded-md px-2 py-1 text-indigo-300 hover:bg-indigo-500/10"
          >
            Tháng này
          </button>
          {/* <button
            onClick={() => {
              const now = dayjs();
              setYear(now.year());
              onChange(now.year(now.year()).month(0).format("YYYY-MM"));
              setOpen(false);
            }}
            className="rounded-md px-2 py-1 text-zinc-300 hover:bg-white/10"
          >
            Clear
          </button> */}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`relative inline-block ${className}`}>
      <button
        ref={btnRef}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm
                   text-zinc-100 outline-none ring-offset-0 hover:bg-white/15 focus:ring-2 focus:ring-indigo-500"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>{label}</span>
        <svg viewBox="0 0 24 24" className="h-4 w-4 opacity-80" fill="currentColor">
          <path d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && typeof document !== "undefined" && createPortal(panel, document.body)}
    </div>
  );
}
