"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import MealIllustration from "./MealIllustration";
import { BadgePill, type Badge } from "./MealTabs";
import { MEALS } from "@/lib/meals";
import type { MealView, Row } from "@/lib/menuEngine";
import type { MealKey } from "@/lib/types";

type Props = {
  meal: MealKey;
  view: MealView;
  timing: string;
  sheetLabel?: string;
  badge?: Badge;
  direction: number;
  panelKey: string;
  footnote: string;
  onSwipe: (dir: 1 | -1) => void;
};

const EASE = [0.22, 1, 0.36, 1] as const;

const panel = {
  enter: (d: number) => ({ opacity: 0, x: d * 20 }),
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.42, ease: EASE, staggerChildren: 0.045, delayChildren: 0.06 },
  },
  exit: (d: number) => ({ opacity: 0, x: d * -20, transition: { duration: 0.2, ease: EASE } }),
};

const item = {
  enter: { opacity: 0, y: 10 },
  center: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

function VegIndicator() {
  return (
    <span
      title="Vegetarian"
      aria-label="Vegetarian"
      className="inline-flex h-3 w-3 shrink-0 items-center justify-center rounded-[2px] border border-olive/80"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-olive" />
    </span>
  );
}

export default function MenuList({
  meal,
  view,
  timing,
  sheetLabel,
  badge,
  direction,
  panelKey,
  footnote,
  onSwipe,
}: Props) {
  const m = MEALS.find((x) => x.key === meal)!;
  let n = 0;
  const next = () => ++n;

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
          <motion.div key={panelKey} custom={direction} variants={panel} initial="enter" animate="center" exit="exit">
            <motion.header variants={item} className="flex flex-col items-center text-center">
              <MealIllustration meal={meal} draw className="h-14 w-14 text-ink sm:h-18 sm:w-18" strokeWidth={1.35} />
              <span className="mt-3.5 inline-flex items-baseline gap-1.5">
                <span className="font-sloop text-[1.45rem] leading-[0.8] text-terracotta">Course</span>
                <span className="label">{m.numeral}</span>
              </span>
              <h3 className="mt-1.5 font-serif text-[clamp(2.25rem,7vw,3.35rem)] font-normal leading-none text-ink">
                {m.label}
              </h3>
              <span className="mt-2.5 font-mono text-[0.68rem] uppercase tracking-label text-ink-soft">{timing}</span>
              {sheetLabel && (
                <span className="mt-1 font-serif text-xs text-ink-faint">
                  Listed as &ldquo;{sheetLabel}&rdquo; on the mess sheet
                </span>
              )}
              {badge && (
                <span className="mt-3">
                  <BadgePill badge={badge} />
                </span>
              )}
              <Ornament />
            </motion.header>

            {view.kind === "empty" && (
              <motion.p variants={item} className="py-10 text-center font-serif text-xl text-ink-soft">
                Nothing listed for this sitting.
              </motion.p>
            )}

            {view.kind === "list" && (
              <ol className="mx-auto max-w-2xl divide-y divide-divider/60" aria-label={`${m.label} items`}>
                {view.rows.map((r) => (
                  <MenuRow key={`${r.slot}-${r.original}`} row={r} n={next()} />
                ))}
              </ol>
            )}

            {view.kind === "sections" && (
              <div className="mx-auto max-w-2xl">
                {view.sections.map((s) => (
                  <section key={s.title || "other"} aria-label={s.title || undefined} className="mt-8 first:mt-0">
                    {s.title && <SectionHeading title={s.title} />}
                    <ol className="divide-y divide-divider/60">
                      {s.rows.map((r) => (
                        <MenuRow key={`${r.slot}-${r.original}`} row={r} n={next()} />
                      ))}
                    </ol>
                  </section>
                ))}
                {view.dessert && (
                  <motion.div variants={item} className="mt-10 flex flex-col items-center text-center sm:mt-12" aria-label="Dessert">
                    <span className="label !text-terracotta">Dessert</span>
                    <span className="mt-2 font-sloop text-[clamp(2.1rem,6.5vw,3.1rem)] leading-[0.95] text-terracotta">
                      {view.dessert.text}
                    </span>
                    <span aria-hidden className="mt-4 flex items-center gap-2 text-terracotta/60">
                      <span className="h-px w-8 bg-current" />
                      <span className="h-1 w-1 rotate-45 bg-current" />
                      <span className="h-px w-8 bg-current" />
                    </span>
                  </motion.div>
                )}
              </div>
            )}

            {view.kind === "snacks" && (
              <div className="mx-auto max-w-2xl">
                <ol aria-label="Snack" className="divide-y divide-divider/60">
                  {view.snack && <MenuRow row={view.snack} n={next()} />}
                  {view.others.map((r) => (
                    <MenuRow key={`${r.slot}-${r.original}`} row={r} n={next()} />
                  ))}
                </ol>
                {view.beverages.length > 0 && (
                  <section aria-label="Beverages" className="mt-8">
                    <SectionHeading title="To drink" />
                    <ol className="divide-y divide-divider/60">
                      {view.beverages.map((r) => (
                        <MenuRow key={`${r.slot}-${r.original}`} row={r} n={next()} />
                      ))}
                    </ol>
                  </section>
                )}
              </div>
            )}

            <motion.footer variants={item} className="mt-9 flex flex-col items-center gap-1 text-center">
              <span className="label !text-[0.58rem]">{footnote}</span>
              <span className="label !text-[0.58rem] sm:hidden">Swipe left or right for the next sitting</span>
            </motion.footer>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function SectionHeading({ title }: { title: string }) {
  return (
    <motion.h4 variants={item} className="mb-1 flex items-center gap-4">
      <span className="font-serif text-lg tracking-wide text-ink sm:text-xl">{title}</span>
      <span aria-hidden className="h-px flex-1 bg-divider" />
    </motion.h4>
  );
}

function MenuRow({ row, n }: { row: Row; n: number }) {
  const showSlot = row.slotLabel.toLowerCase() !== row.text.toLowerCase();
  const pill = row.tag && row.tag.kind !== "coffee" ? row.tag : null;
  const coffee = row.tag?.kind === "coffee" ? row.tag : null;

  return (
    <motion.li variants={item} className="flex items-baseline gap-2.5 py-3 sm:gap-3 sm:py-3.5">
      <span className="w-6 shrink-0 font-mono text-[0.62rem] text-ink-faint sm:w-8 sm:text-[0.65rem]">
        {String(n).padStart(2, "0")}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-1">
          <span className="min-w-0 break-words font-serif text-[clamp(1.05rem,4vw,1.35rem)] leading-snug text-ink">
            {row.text}
          </span>
          {showSlot ? (
            <>
              <span className="leader" aria-hidden />
              <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[0.55rem] uppercase tracking-label text-ink-faint sm:text-[0.62rem]">
                <VegIndicator />
                <span>{row.slotLabel}</span>
              </span>
            </>
          ) : (
            <>
              <span className="leader" aria-hidden />
              <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[0.55rem] uppercase tracking-label text-ink-faint">
                <VegIndicator />
              </span>
            </>
          )}
        </div>
        {(pill || row.accompaniment || coffee) && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            {pill && (
              <span
                className={`rounded-full border px-2 py-[1px] font-mono text-[0.54rem] uppercase tracking-label ${
                  pill.kind === "seasonal" ? "border-saffron/70 text-[#8A6420]" : "border-terracotta/50 text-terracotta-deep"
                }`}
              >
                {pill.label}
              </span>
            )}
            {row.accompaniment && (
              <span className="font-serif text-[0.92rem] text-ink-soft">
                with {row.accompaniment}
              </span>
            )}
            {coffee && (
              <span className="font-mono text-[0.56rem] uppercase tracking-label text-ink-faint">
                {coffee.label}
              </span>
            )}
          </div>
        )}
      </div>
    </motion.li>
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
