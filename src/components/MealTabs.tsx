"use client";

import { motion, type PanInfo } from "framer-motion";
import { Coffee, Moon, Sun, Sunrise } from "lucide-react";
import { useEffect, useRef } from "react";
import MealIllustration from "./MealIllustration";
import PulseDot from "./PulseDot";
import { MEALS } from "@/lib/meals";
import type { MealKey } from "@/lib/types";

export type Badge = { kind: "serving" | "next"; text: string };

type Props = {
  selected: MealKey;
  onSelect: (m: MealKey) => void;
  timings: Record<MealKey, string>;
  shortTimings?: Record<MealKey, string>;
  badges: Partial<Record<MealKey, Badge>>;
};


const MEAL_ICONS: Record<MealKey, typeof Sunrise> = {
  breakfast: Sunrise,
  lunch: Sun,
  snacks: Coffee,
  dinner: Moon,
};

export function BadgePill({ badge, small = false }: { badge: Badge; small?: boolean }) {
  const serving = badge.kind === "serving";
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-mono uppercase tracking-label ${
        small ? "px-2 py-0.5 text-[0.52rem]" : "px-3 py-1 text-[0.6rem]"
      } ${serving ? "border-olive/45 bg-olive/5 text-olive" : "border-saffron/60 text-[#8A6420]"}`}
    >
      {serving ? <PulseDot /> : <span className="h-1.5 w-1.5 rounded-full bg-saffron" aria-hidden />}
      {badge.text}
    </span>
  );
}

export default function MealTabs({ selected, onSelect, timings, shortTimings, badges }: Props) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const idx = MEALS.findIndex((m) => m.key === selected);

  const first = useRef(true);
  useEffect(() => {
    // Next frame, and only the tab strip scrolls: scrollIntoView forced a
    // synchronous layout of the whole page while it was opening.
    const raf = requestAnimationFrame(() => {
      const el = refs.current[selected];
      const box = el?.parentElement;
      if (!el || !box || box.scrollWidth <= box.clientWidth) return;
      box.scrollTo({
        left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2,
        behavior: first.current ? "auto" : "smooth",
      });
      first.current = false;
    });
    return () => cancelAnimationFrame(raf);
  }, [selected]);

  const go = (i: number) => {
    const next = MEALS[(i + MEALS.length) % MEALS.length];
    onSelect(next.key);
    refs.current[next.key]?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(idx + 1);
    else if (e.key === "ArrowLeft") go(idx - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(MEALS.length - 1);
    else return;
    e.preventDefault();
  };

  const onPanEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) < 40 || Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
    const next = idx + (info.offset.x < 0 ? 1 : -1);
    if (next >= 0 && next < MEALS.length) onSelect(MEALS[next].key);
  };

  return (
    <motion.div
      role="tablist"
      aria-label="Meals"
      onKeyDown={onKey}
      onPanEnd={onPanEnd}
      style={{ touchAction: "pan-y" }}
      className="no-scrollbar relative flex snap-x snap-mandatory gap-1.5 overflow-x-auto rounded-[8px] border border-divider bg-paper-card p-1.5 sm:grid sm:grid-cols-4 sm:gap-0 sm:overflow-visible sm:rounded-none sm:border-x-0 sm:bg-transparent sm:p-0"
    >
      {/* Desktop selection: one indicator slid with a transform (no layout measuring). */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 hidden transition-transform duration-500 ease-calm sm:block"
        style={{ width: `${100 / MEALS.length}%`, transform: `translateX(${Math.max(idx, 0) * 100}%)` }}
      >
        <span className="absolute inset-0 bg-paper-card" />
        <span className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-terracotta" />
      </span>
      {MEALS.map((m) => {
        const active = m.key === selected;
        const badge = badges[m.key];
        const Icon = MEAL_ICONS[m.key];
        const compactTime = shortTimings?.[m.key] ?? timings[m.key];

        return (
          <button
            key={m.key}
            ref={(el) => {
              refs.current[m.key] = el;
            }}
            id={`tab-${m.key}`}
            role="tab"
            type="button"
            aria-selected={active}
            aria-controls="meal-panel"
            aria-label={`${m.label}, ${timings[m.key]}${badge ? `, ${badge.text}` : ""}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(m.key)}
            className="group relative flex min-h-[54px] min-w-[7.4rem] flex-1 shrink-0 snap-start flex-col items-start justify-center rounded-[6px] px-3 py-2 text-left sm:min-w-0 sm:rounded-none sm:px-5 sm:py-5 [&:not(:first-child)]:sm:border-l [&:not(:first-child)]:sm:border-divider"
          >
            <span
              aria-hidden
              className={`absolute inset-0 rounded-[6px] bg-ink transition-opacity duration-300 sm:hidden ${
                active ? "opacity-100" : "opacity-0"
              }`}
            />

            <span className="relative hidden min-h-[1.35rem] w-full items-center justify-between gap-2 sm:flex">
              <span className="label inline-flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 text-ink-faint" strokeWidth={1.6} aria-hidden />
                {m.numeral}
              </span>
              {badge && <BadgePill badge={badge} small />}
            </span>

            <MealIllustration
              meal={m.key}
              className={`relative mt-2.5 hidden h-9 w-9 transition-colors duration-300 sm:block ${
                active ? "text-terracotta" : "text-ink-soft group-hover:text-ink"
              }`}
              strokeWidth={1.35}
            />

            <span className="relative flex w-full items-center justify-between gap-1.5 sm:mt-2.5">
              <span
                className={`font-serif text-[1rem] leading-tight transition-colors duration-200 sm:text-2xl ${
                  active ? "text-paper sm:text-ink" : "text-ink-soft group-hover:text-ink"
                }`}
              >
                {m.label}
              </span>
              {badge && (
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[0.5rem] uppercase tracking-[0.1em] sm:hidden ${
                    badge.kind === "serving"
                      ? active
                        ? "bg-olive/30 text-[#DCE7B0]"
                        : "bg-olive/10 text-olive"
                      : active
                        ? "bg-saffron/25 text-saffron-soft"
                        : "bg-saffron/15 text-[#8A6420]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${badge.kind === "serving" ? "bg-olive" : "bg-saffron"}`}
                    aria-hidden
                  />
                  {badge.kind === "serving" ? "Now" : "Next"}
                </span>
              )}
            </span>

            <span
              className={`relative mt-0.5 block font-mono text-[0.55rem] uppercase tracking-[0.1em] sm:hidden ${
                active ? "text-paper/80" : "text-ink-faint"
              }`}
            >
              {compactTime}
            </span>

            <span className="relative mt-1 hidden font-mono text-[0.6rem] uppercase tracking-label text-ink-faint sm:block">
              {timings[m.key]}
            </span>
          </button>
        );
      })}
    </motion.div>
  );
}
