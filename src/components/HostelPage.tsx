"use client";

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import DateStrip from "./DateStrip";
import MealTabs, { type Badge } from "./MealTabs";
import MenuList from "./MenuList";
import EmptyState from "./EmptyState";
import ErrorBoundary from "./ErrorBoundary";
import Footer from "./Footer";
import type { HostelConfig } from "@/config/hostels";
import { fmt, relativeLabel, zonedClock } from "@/lib/date";
import { MEALS } from "@/lib/meals";
import {
  DEFAULT_MEAL_TIMINGS,
  MEAL_PAGE_TIMINGS,
  computeLiveMealStatus,
  getHostelMealItems,
  hasHostelDateMenu,
  type MenuJson,
} from "@/lib/messMenu";
import type { MenuLoadState } from "@/lib/useMenuData";
import type { MealKey } from "@/lib/types";
import { useNow } from "@/lib/useNow";

type Props = {
  hostel: HostelConfig;
  index: number;
  menuState: MenuLoadState;
  date: string | null;
  onDateChange: (key: string) => void;
  onBack: () => void;
};

const EASE = [0.22, 1, 0.36, 1] as const;

export default function HostelPage({ hostel, index, menuState, date, onDateChange, onBack }: Props) {
  const now = useNow(1000);
  const clock = useMemo(() => zonedClock(now ?? new Date()), [now]);
  const today = clock.key;
  const menuData: MenuJson | null = menuState.status === "ready" ? menuState.data : null;
  const mealTimings = menuData?.mealTimings ?? DEFAULT_MEAL_TIMINGS;

  // Default selected date is TODAY unless student explicitly picked another date.
  const effectiveDate = date ?? today;

  const live = useMemo(
    () => computeLiveMealStatus(clock.totalSeconds, mealTimings),
    [clock.totalSeconds, mealTimings]
  );

  const [meal, setMeal] = useState<MealKey>(() => live.currentMeal?.meal ?? live.nextMeal.meal);
  const [direction, setDirection] = useState(1);
  const initialised = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const num = String(index + 1).padStart(2, "0");

  useEffect(() => {
    if (initialised.current) return;
    initialised.current = true;
    if (effectiveDate === today) {
      setMeal(live.currentMeal?.meal ?? live.nextMeal.meal);
    } else {
      setMeal("breakfast");
    }
  }, [effectiveDate, today, live]);

  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack]);

  const badges: Partial<Record<MealKey, Badge>> = {};
  if (effectiveDate === today) {
    if (live.currentMeal) {
      badges[live.currentMeal.meal] = { kind: "serving", text: "Serving Now" };
    } else if (!live.isTomorrow) {
      badges[live.nextMeal.meal] = { kind: "next", text: `Up Next · ${live.nextMeal.startLabel}` };
    }
  }

  const selectMeal = (m: MealKey) => {
    const from = MEALS.findIndex((x) => x.key === meal);
    const to = MEALS.findIndex((x) => x.key === m);
    setDirection(to >= from ? 1 : -1);
    setMeal(m);
  };

  const swipe = (dir: 1 | -1) => {
    const i = MEALS.findIndex((x) => x.key === meal) + dir;
    if (i >= 0 && i < MEALS.length) selectMeal(MEALS[i].key);
  };

  const rel = relativeLabel(effectiveDate, today);
  const hasDateMenu = hasHostelDateMenu(menuData, hostel.id, effectiveDate);
  const items = getHostelMealItems(menuData, hostel.id, effectiveDate, meal);

  return (
    <div ref={rootRef} tabIndex={-1} className="min-h-dvh outline-none">
      <div className="sticky top-0 z-20 border-b border-divider bg-paper/95">
        <div className="page-shell flex items-center justify-between gap-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-2.5 sm:py-3.5">
          <button
            type="button"
            onClick={onBack}
            className="group flex min-h-[44px] items-center gap-2 rounded-full pr-2 text-ink sm:gap-2.5"
            aria-label="Back to hostels"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-divider bg-paper-card transition-colors group-hover:border-ink sm:h-9 sm:w-9">
              <ArrowLeft className="h-4 w-4 transition-transform duration-300 ease-calm group-hover:-translate-x-0.5" aria-hidden />
            </span>
            <span className="label !text-ink">Back to hostels</span>
          </button>

          <div className="flex min-w-0 items-center gap-2.5 text-right sm:gap-3">
            <span className="label hidden truncate sm:inline">
              No. {num} &middot; {hostel.name}
            </span>
            <span className="hidden h-3 w-px bg-divider sm:inline-block" aria-hidden />
            <span className="label whitespace-nowrap !text-[0.6rem] !text-ink-faint sm:hidden">
              {fmt.weekdayShort(today)}, {fmt.dayNum(today)} {fmt.monthShort(today)}
            </span>
            <span className="label hidden whitespace-nowrap !text-ink-faint sm:inline">{fmt.long(today)}</span>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.45, delay: 0.14, ease: EASE }}
        className="page-shell pb-[max(4rem,env(safe-area-inset-bottom))]"
      >
        <header className="flex items-end gap-4 pb-6 pt-5 sm:gap-8 sm:pb-9 sm:pt-10">
          <motion.span
            aria-hidden
            layout="position"
            layoutId={`hostel-num-${hostel.id}`}
            className="font-serif text-[clamp(3.25rem,14vw,7.5rem)] font-light leading-[0.8] tracking-tight text-terracotta"
            style={{ fontVariationSettings: '"opsz" 144, "SOFT" 50' }}
          >
            {num}
          </motion.span>
          <div className="min-w-0 pb-0.5 sm:pb-1">
            <span className="label">No. {num} &middot; Hostel Mess</span>
            <motion.h1
              layout="position"
              layoutId={`hostel-name-${hostel.id}`}
              className="mt-1 font-serif text-[clamp(1.75rem,7vw,3.5rem)] leading-[1.04] tracking-[-0.01em] text-ink"
            >
              {hostel.name}
            </motion.h1>
            <p className="mt-1.5 font-serif text-[clamp(0.95rem,3vw,1.125rem)] italic text-ink-soft sm:mt-2">
              {rel ? `${rel}, ` : ""}
              {fmt.long(effectiveDate)}
            </p>
          </div>
        </header>

        {menuState.status === "loading" && (
          <p className="py-20 text-center font-serif text-xl italic text-ink-faint" role="status">
            Setting the table&hellip;
          </p>
        )}

        {menuState.status === "error" && (
          <div className="card-paper rounded-[6px] border border-divider">
            <EmptyState
              eyebrow="Something went wrong"
              title="We couldn’t load the menu data right now."
              message="Please refresh the page in a moment."
              action={
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="rounded-full border border-ink px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-label text-ink transition-colors hover:bg-ink hover:text-paper"
                >
                  Refresh
                </button>
              }
            />
          </div>
        )}

        {menuData && (
          <>
            <section aria-label="Date selector" className="border-t border-divider pt-5">
              <DateStrip
                selected={effectiveDate}
                today={today}
                hasData={(k) => hasHostelDateMenu(menuData, hostel.id, k)}
                onChange={onDateChange}
              />
            </section>

            <section aria-label="Meals" className="mt-6 sm:mt-8">
              <MealTabs
                selected={meal}
                onSelect={selectMeal}
                timings={MEAL_PAGE_TIMINGS}
                shortTimings={mealTimings}
                badges={badges}
              />

              <div className="mt-5 sm:mt-7">
                {!hasDateMenu ? (
                  <div className="card-paper mx-auto w-full max-w-4xl rounded-[6px] border border-divider">
                    <EmptyState
                      eyebrow={fmt.long(effectiveDate)}
                      title="Menu not yet published for this day."
                    />
                  </div>
                ) : (
                  <ErrorBoundary
                    resetKey={`${effectiveDate}:${meal}`}
                    fallback={
                      <div className="card-paper mx-auto w-full max-w-4xl rounded-[6px] border border-divider">
                        <EmptyState title="Menu not yet published for this day." />
                      </div>
                    }
                  >
                    <MenuList
                      meal={meal}
                      items={items}
                      timing={MEAL_PAGE_TIMINGS[meal]}
                      badge={badges[meal]}
                      direction={direction}
                      panelKey={`${effectiveDate}:${meal}`}
                      footnote={`${hostel.name} · ${fmt.long(effectiveDate)}`}
                      onSwipe={swipe}
                    />
                  </ErrorBoundary>
                )}
              </div>
            </section>
          </>
        )}

        <Footer />
      </motion.div>
    </div>
  );
}
