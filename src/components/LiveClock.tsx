"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ZonedClock } from "@/lib/date";

const EASE = [0.22, 1, 0.36, 1] as const;

function AnimatedDigit({ char }: { char: string }) {
  const reduce = useReducedMotion();
  if (reduce || char === ":" || char === " ") {
    return <span className="inline-block">{char}</span>;
  }
  return (
    <span className="relative inline-flex h-[1.15em] w-[0.62em] items-center justify-center overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={char}
          initial={{ y: "40%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-40%", opacity: 0 }}
          transition={{ duration: 0.24, ease: EASE }}
          className="inline-block"
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function AnalogClock({ clock, size = 44 }: { clock: ZonedClock | null; size?: number }) {
  const secDeg = clock ? clock.seconds * 6 : 0;
  const minDeg = clock ? clock.minutes * 6 + clock.seconds * 0.1 : 0;
  const hourDeg = clock ? (clock.hours12 % 12) * 30 + clock.minutes * 0.5 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="shrink-0 text-ink"
    >
      <circle cx="24" cy="24" r="21" fill="#FBF8F2" stroke="#DDD3C5" strokeWidth="1.2" />
      {/* Subtle 12, 3, 6, 9 hour ticks */}
      <line x1="24" y1="5.5" x2="24" y2="8.5" stroke="#81776A" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="42.5" y1="24" x2="39.5" y2="24" stroke="#81776A" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="24" y1="42.5" x2="24" y2="39.5" stroke="#81776A" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="5.5" y1="24" x2="8.5" y2="24" stroke="#81776A" strokeWidth="1.2" strokeLinecap="round" />

      {/* Hour hand */}
      <g transform={`rotate(${hourDeg} 24 24)`}>
        <line x1="24" y1="24" x2="24" y2="14" stroke="#1F1B16" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      {/* Minute hand */}
      <g transform={`rotate(${minDeg} 24 24)`}>
        <line x1="24" y1="24" x2="24" y2="9.5" stroke="#1F1B16" strokeWidth="1.3" strokeLinecap="round" />
      </g>
      {/* Second hand */}
      <g transform={`rotate(${secDeg} 24 24)`}>
        <line x1="24" y1="27.5" x2="24" y2="8.5" stroke="#C65D3B" strokeWidth="1" strokeLinecap="round" />
      </g>
      <circle cx="24" cy="24" r="1.8" fill="#C65D3B" />
    </svg>
  );
}

type Props = {
  clock: ZonedClock | null;
  compact?: boolean;
};

export default function LiveClock({ clock, compact = false }: Props) {
  const timeStr = clock
    ? `${String(clock.hours12).padStart(2, "0")}:${String(clock.minutes).padStart(2, "0")}:${String(clock.seconds).padStart(2, "0")}`
    : "--:--:--";
  const ampm = clock?.ampm ?? "--";

  if (compact) {
    const compactTime = clock
      ? `${String(clock.hours12).padStart(2, "0")}:${String(clock.minutes).padStart(2, "0")}`
      : "--:--";
    return (
      <div
        className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[0.62rem] uppercase tracking-[0.12em] text-ink tabular-nums sm:text-[0.7rem]"
        aria-label={clock ? `Current time ${timeStr} ${ampm} IST` : "Loading current time"}
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-olive" aria-hidden />
        <span className="inline-flex items-center sm:hidden">
          {compactTime} <span className="ml-1 text-ink-faint">{ampm}</span>
        </span>
        <span className="hidden items-center sm:inline-flex">
          {timeStr.split("").map((ch, idx) => (
            <AnimatedDigit key={idx} char={ch} />
          ))}
          <span className="ml-1.5 text-ink-faint">{ampm} IST</span>
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 sm:gap-3.5">
      <div className="shrink-0">
        <AnalogClock clock={clock} size={42} />
      </div>
      <div className="min-w-0">
        <span className="label block !text-[0.58rem] sm:!text-[0.62rem]">Campus Time &middot; IST</span>
        <div
          className="mt-0.5 flex items-baseline gap-1.5 font-serif text-[clamp(1.35rem,5.5vw,1.85rem)] font-light leading-none tracking-tight text-ink tabular-nums"
          aria-live="off"
        >
          <span className="inline-flex items-center">
            {timeStr.split("").map((ch, idx) => (
              <AnimatedDigit key={idx} char={ch} />
            ))}
          </span>
          <span className="font-mono text-[0.65rem] font-medium uppercase tracking-label text-terracotta">
            {ampm}
          </span>
        </div>
      </div>
    </div>
  );
}
