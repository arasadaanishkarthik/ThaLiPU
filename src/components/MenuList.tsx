"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import MealIllustration from "./MealIllustration";
import { BadgePill, type Badge } from "./MealTabs";
import EmptyState from "./EmptyState";
import { MEALS } from "@/lib/meals";
import type { MealKey } from "@/lib/types";

type Props = {
  meal: MealKey;
  items: string[] | null;
  timing: string;
  badge?: Badge;
  direction: number;
  panelKey: string;
  footnote: string;
  onSwipe: (dir: 1 | -1) => void;
};

const EASE = [0.22, 1, 0.36, 1] as const;

const panelVariants = {
  enter: (d: number) => ({ opacity: 0, x: d * 20 }),
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.42, ease: EASE, staggerChildren: 0.045, delayChildren: 0.06 },
  },
  exit: (d: number) => ({ opacity: 0, x: d * -20, transition: { duration: 0.2, ease: EASE } }),
};

const itemVariants = {
  enter: { opacity: 0, y: 10 },
  center: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

function VegIndicator() {
  return (
    <span
      title="Vegetarian"
      aria-label="Vegetarian"
      className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border border-olive/80"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-olive" />
    </span>
  );
}

function Ornament() {
  return (
    <span aria-hidden className="my-6 flex w-36 items-center gap-3 text-ink-faint">
      <span className="h-px flex-1 bg-divider" />
      <svg viewBox="0 0 20 8" className="h-2 w-5" fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M1 4c3-3.4 6-3.4 9 0s6 3.4 9 0" strokeLinecap="round" />
      </svg>
      <span className="h-px flex-1 bg-divider" />
    </span>
  );
}

export default function MenuList({
  meal,
  items,
  timing,
  badge,
  direction,
  panelKey,
  footnote,
  onSwipe,
}: Props) {
  const m = MEALS.find((x) => x.key === meal)!;

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -70 || info.velocity.x < -500) onSwipe(1);
    else if (info.offset.x > 70 || info.velocity.x > 500) onSwipe(-1);
  };

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.16}
      dragSnapToOrigin
      onDragEnd={onDragEnd}
      className="card-paper relative mx-auto w-full max-w-4xl overflow-hidden rounded-[6px] border border-divider"
    >
      <span aria-hidden className="pointer-events-none absolute inset-2 rounded-[4px] border border-divider/70 sm:inset-3" />

      <div id="meal-panel" role="tabpanel" aria-labelledby={`tab-${meal}`} tabIndex={0} className="relative px-4 py-7 sm:px-12 sm:py-12">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={panelKey}
            custom={direction}
            variants={panelVariants}
            initial="enter"
            animate="center"
            exit="exit"
          >
            <motion.header variants={itemVariants} className="flex flex-col items-center text-center">
              <MealIllustration meal={meal} draw className="h-14 w-14 text-ink sm:h-18 sm:w-18" strokeWidth={1.35} />
              <span className="label mt-3.5">Course {m.numeral}</span>
              <h3
                className="mt-1.5 font-serif text-[2.4rem] font-light italic leading-none text-ink sm:text-[3.25rem]"
                style={{ fontVariationSettings: '"opsz" 144' }}
              >
                {m.label}
              </h3>
              <span className="mt-2.5 font-mono text-[0.68rem] uppercase tracking-label text-ink-soft">{timing}</span>
              {badge && (
                <span className="mt-3">
                  <BadgePill badge={badge} />
                </span>
              )}
              <Ornament />
            </motion.header>

            {!items || items.length === 0 ? (
              <EmptyState />
            ) : (
              <ol className="mx-auto max-w-xl divide-y divide-divider/60" aria-label={`${m.label} items`}>
                {items.map((dish, idx) => (
                  <motion.li
                    key={`${dish}-${idx}`}
                    variants={itemVariants}
                    className="flex items-baseline gap-2.5 py-3 sm:gap-3 sm:py-3.5"
                  >
                    <span className="w-6 shrink-0 font-mono text-[0.62rem] text-ink-faint sm:w-8 sm:text-[0.65rem]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="flex min-w-0 flex-1 items-baseline gap-1">
                      <span className="min-w-0 break-words font-serif text-[clamp(1.05rem,4vw,1.35rem)] leading-snug text-ink">
                        {dish}
                      </span>
                      <span className="leader" aria-hidden />
                      <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[0.58rem] uppercase tracking-label text-ink-faint">
                        <VegIndicator />
                        <span className="hidden sm:inline">Veg</span>
                      </span>
                    </div>
                  </motion.li>
                ))}
              </ol>
            )}

            <motion.footer variants={itemVariants} className="mt-9 flex flex-col items-center gap-1 text-center">
              <span className="label !text-[0.58rem]">{footnote}</span>
              <span className="label !text-[0.58rem] sm:hidden">Swipe left or right to switch meals</span>
            </motion.footer>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
