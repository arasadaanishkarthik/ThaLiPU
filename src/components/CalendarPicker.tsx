"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, fmt, fromKey, keyOf } from "@/lib/date";

type Month = { y: number; m: number };
const monthOfKey = (k: string): Month => ({ y: Number(k.slice(0, 4)), m: Number(k.slice(5, 7)) });
const shift = ({ y, m }: Month, n: number): Month => {
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 };
};

type Props = {
  selected: string;
  today: string;
  hasData: (key: string) => boolean;
  onSelect: (key: string) => void;
};

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export default function CalendarPicker({ selected, today, hasData, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<Month>(() => monthOfKey(selected));
  const [focusKey, setFocusKey] = useState(selected);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setView(monthOfKey(selected));
    setFocusKey(selected);
  }, [open, selected]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focusKey}"]`)?.focus({ preventScroll: true });
  }, [open, focusKey, view]);

  const days = useMemo(() => {
    const first = keyOf(view.y, view.m, 1);
    const lead = fromKey(first).getUTCDay();
    const inMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();
    const cells: (string | null)[] = Array(lead).fill(null);
    for (let i = 0; i < inMonth; i++) cells.push(addDays(first, i));
    while (cells.length % 7) cells.push(null);
    return cells;
  }, [view]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const moveFocus = (key: string) => {
    setFocusKey(key);
    const k = monthOfKey(key);
    if (k.m !== view.m || k.y !== view.y) setView(k);
  };

  const onGridKey = (e: React.KeyboardEvent) => {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in step) {
      e.preventDefault();
      moveFocus(addDays(focusKey, step[e.key]));
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      const target = shift(monthOfKey(focusKey), e.key === "PageUp" ? -1 : 1);
      const day = Math.min(Number(focusKey.slice(8, 10)), new Date(Date.UTC(target.y, target.m, 0)).getUTCDate());
      moveFocus(keyOf(target.y, target.m, day));
    }
  };

  const shiftMonth = (n: number) => {
    const v = shift(view, n);
    setView(v);
    setFocusKey(keyOf(v.y, v.m, 1));
  };

  return (
    <div
      ref={wrapRef}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Pick a date from calendar"
        className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
          open ? "border-ink bg-ink text-paper" : "border-divider bg-paper-card text-ink hover:border-ink"
        }`}
      >
        <Calendar className="h-4 w-4" strokeWidth={1.6} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Choose a date"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "top right" }}
            className="card-paper absolute right-0 top-full z-30 mt-3 w-[min(19.5rem,calc(100vw-2rem))] rounded-[6px] border border-divider p-3.5 sm:p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-paper-deep"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </button>
              <span className="font-serif text-lg italic text-ink" aria-live="polite">
                {fmt.monthYear(view.y, view.m)}
              </span>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-paper-deep"
              >
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-y-1 text-center" aria-hidden>
              {WEEKDAYS.map((w, i) => (
                <span key={i} className="label py-1 !text-[0.6rem]">
                  {w}
                </span>
              ))}
            </div>
            <div ref={gridRef} role="grid" className="grid grid-cols-7 gap-y-1" onKeyDown={onGridKey}>
              {days.map((key, i) =>
                key ? (
                  <button
                    key={key}
                    type="button"
                    role="gridcell"
                    data-day={key}
                    tabIndex={key === focusKey ? 0 : -1}
                    aria-selected={key === selected}
                    aria-current={key === today ? "date" : undefined}
                    aria-label={`${fmt.long(key)}${key === today ? ", today" : ""}${hasData(key) ? ", menu available" : ", menu not published"}`}
                    onClick={() => {
                      onSelect(key);
                      close();
                    }}
                    className={`relative mx-auto flex h-9 w-9 flex-col items-center justify-center rounded-full font-serif text-[0.95rem] transition-colors ${
                      key === selected
                        ? "bg-terracotta text-paper"
                        : key === today
                          ? "ring-1 ring-inset ring-ink text-ink"
                          : hasData(key)
                            ? "text-ink hover:bg-paper-deep"
                            : "text-ink-faint/65 hover:bg-paper-deep"
                    }`}
                  >
                    {fromKey(key).getUTCDate()}
                    {hasData(key) && key !== selected && (
                      <span className="absolute bottom-1 h-1 w-1 rounded-full bg-saffron" aria-hidden />
                    )}
                  </button>
                ) : (
                  <span key={`e${i}`} />
                )
              )}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-divider pt-3">
              <span className="label flex items-center gap-2 !text-[0.58rem]">
                <span className="h-1.5 w-1.5 rounded-full bg-saffron" aria-hidden /> Menu published
              </span>
              {selected !== today && (
                <button
                  type="button"
                  onClick={() => {
                    onSelect(today);
                    close();
                  }}
                  className="font-mono text-[0.6rem] uppercase tracking-label text-terracotta hover:underline"
                >
                  Jump to Today
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
