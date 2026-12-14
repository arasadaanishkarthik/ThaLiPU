"use client";

import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import CalendarPicker from "./CalendarPicker";
import { addDays, fmt, fromKey } from "@/lib/date";

type Props = {
  selected: string;
  today: string;
  hasData: (key: string) => boolean;
  onChange: (key: string) => void;
};

function diffDays(a: string, b: string) {
  return Math.round((fromKey(a).getTime() - fromKey(b).getTime()) / 86_400_000);
}

export default function DateStrip({ selected, today, hasData, onChange }: Props) {
  const reduce = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const keys = useMemo(() => {
    const start = Math.min(-14, diffDays(selected, today) - 5);
    const end = Math.max(21, diffDays(selected, today) + 5);
    return Array.from({ length: end - start + 1 }, (_, i) => addDays(today, start + i));
  }, [selected, today]);

  useEffect(() => {
    // Measure on the next frame, after the browser's own layout, rather than
    // forcing a synchronous layout of the freshly mounted page.
    const raf = requestAnimationFrame(() => {
      const box = scroller.current;
      const el = box?.querySelector<HTMLElement>(`[data-key="${selected}"]`);
      if (!box || !el) return;
      box.scrollTo({
        left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2,
        behavior: first.current || reduce ? "auto" : "smooth",
      });
      first.current = false;
      if (box.contains(document.activeElement)) el.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [selected, reduce, keys]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      onChange(addDays(selected, e.key === "ArrowLeft" ? -1 : 1));
    }
  };

  const arrowBtn =
    "hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-divider bg-paper-card text-ink transition-colors hover:border-ink sm:flex";

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <button type="button" className={arrowBtn} onClick={() => onChange(addDays(selected, -1))} aria-label="Previous day">
        <ChevronLeft className="h-4 w-4" aria-hidden />
      </button>

      <div
        ref={scroller}
        role="group"
        aria-label="Choose a date"
        onKeyDown={onKey}
        className="no-scrollbar relative flex min-w-0 flex-1 snap-x snap-mandatory gap-1.5 overflow-x-auto py-1 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]"
      >
        {keys.map((k) => {
          const active = k === selected;
          const available = hasData(k);
          const isToday = k === today;
          return (
            <button
              key={k}
              data-key={k}
              type="button"
              onClick={() => onChange(k)}
              tabIndex={active ? 0 : -1}
              aria-pressed={active}
              aria-current={isToday ? "date" : undefined}
              aria-label={`${fmt.long(k)}${isToday ? ", today" : ""}${available ? "" : ", menu not published"}`}
              className={`relative flex min-h-[68px] w-[3.45rem] shrink-0 snap-center flex-col items-center justify-center rounded-full px-1 py-2 transition-colors sm:w-16 sm:py-2.5 ${
                !active && isToday ? "ring-1 ring-inset ring-ink/35" : ""
              }`}
            >
              <span
                aria-hidden
                className={`absolute inset-0 rounded-full bg-terracotta transition-[opacity,transform] duration-300 ease-calm ${
                  active ? "scale-100 opacity-100" : "scale-75 opacity-0"
                }`}
              />
              <span
                className={`relative font-mono text-[0.58rem] uppercase tracking-label transition-colors duration-200 ${
                  active ? "text-paper/85" : isToday ? "font-medium text-terracotta" : "text-ink-faint"
                }`}
              >
                {isToday ? "Today" : fmt.weekdayShort(k)}
              </span>
              <span
                className={`relative mt-1 font-serif text-[1.4rem] leading-none transition-colors duration-200 ${
                  active ? "text-paper" : available ? "text-ink" : "text-ink-faint/60"
                }`}
              >
                {fmt.dayNum(k)}
              </span>
              <span
                className={`relative mt-1.5 flex items-center gap-1 font-mono text-[0.54rem] uppercase tracking-label transition-colors duration-200 ${
                  active ? "text-paper/85" : "text-ink-faint"
                }`}
              >
                {available ? fmt.monthShort(k) : "—"}
              </span>
              {isToday && !active && (
                <span className="mt-1 h-1 w-1 rounded-full bg-terracotta" aria-hidden />
              )}
            </button>
          );
        })}
      </div>

      <button type="button" className={arrowBtn} onClick={() => onChange(addDays(selected, 1))} aria-label="Next day">
        <ChevronRight className="h-4 w-4" aria-hidden />
      </button>

      <CalendarPicker selected={selected} today={today} hasData={hasData} onSelect={onChange} />
    </div>
  );
}
