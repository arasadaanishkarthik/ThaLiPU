"use client";

import { AnimatePresence, animate, motion, useMotionValue, type PanInfo } from "framer-motion";
import { CakeSlice, Clock, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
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
  enter: (d: number) => ({ opacity: 0, x: d * 24 }),
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.45, ease: EASE, staggerChildren: 0.04, delayChildren: 0.05 },
  },
  exit: (d: number) => ({ opacity: 0, x: d * -24, transition: { duration: 0.2, ease: EASE } }),
};

const item = {
  enter: { opacity: 0, y: 12 },
  center: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const group = {
  enter: { opacity: 0, y: 16 },
  center: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE, staggerChildren: 0.045 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const dessertIn = {
  enter: { opacity: 0, y: 18, scale: 0.97 },
  center: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: EASE, delay: 0.12 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

type Accent = { bar: string; dot: string; text: string };
const ACCENTS: Record<string, Accent> = {
  "South Indian": { bar: "bg-olive", dot: "bg-olive", text: "text-olive" },
  "North Indian": { bar: "bg-terracotta", dot: "bg-terracotta", text: "text-terracotta" },
};
const DEFAULT_ACCENT: Accent = { bar: "bg-saffron", dot: "bg-saffron", text: "text-[#8A6420]" };
const accentFor = (title: string) => ACCENTS[title] ?? DEFAULT_ACCENT;

function countDishes(view: MealView): number {
  switch (view.kind) {
    case "list":
      return view.rows.length;
    case "sections":
      return view.sections.reduce((n, s) => n + s.rows.length, 0) + (view.dessert ? 1 : 0);
    case "snacks":
      return (view.snack ? 1 : 0) + view.others.length + view.beverages.length;
    default:
      return 0;
  }
}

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
  const dishes = countDishes(view);
  const dessert = view.kind === "sections" ? view.dessert : undefined;
  let n = 0;
  const next = () => ++n;

  // Swipe via pan + a transform-only offset. (Framer's `drag` builds a layout
  // projection tree that re-measures the page on every animated frame.)
  const x = useMotionValue(0);
  const onPan = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > Math.abs(info.offset.y)) x.set(info.offset.x * 0.16);
  };
  const onPanEnd = (_: unknown, info: PanInfo) => {
    animate(x, 0, { type: "spring", stiffness: 420, damping: 34 });
    if (Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
    if (info.offset.x < -70 || info.velocity.x < -500) onSwipe(1);
    else if (info.offset.x > 70 || info.velocity.x > 500) onSwipe(-1);
  };

  return (
    <motion.div
      onPan={onPan}
      onPanEnd={onPanEnd}
      style={{ x, touchAction: "pan-y" }}
      className="card-lux relative mx-auto w-full max-w-5xl overflow-hidden rounded-[14px] border border-divider/80"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-olive/70 via-saffron to-terracotta/80"
      />

      <div
        id="meal-panel"
        role="tabpanel"
        aria-labelledby={`tab-${meal}`}
        tabIndex={0}
        className="relative px-3.5 pb-6 pt-6 sm:px-8 sm:pb-9 sm:pt-8 lg:px-10"
      >
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div key={panelKey} custom={direction} variants={panel} initial="enter" animate="center" exit="exit">
            <motion.header
              variants={item}
              className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:gap-5 sm:text-left"
            >
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-divider bg-paper shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] sm:h-[4.5rem] sm:w-[4.5rem]">
                <MealIllustration meal={meal} draw className="h-10 w-10 text-ink sm:h-11 sm:w-11" strokeWidth={1.35} />
              </span>

              <div className="min-w-0 flex-1">
                <span className="inline-flex items-baseline gap-1.5">
                  <span className="font-sloop text-[1.3rem] leading-[0.8] text-terracotta">Course</span>
                  <span className="label">{m.numeral}</span>
                </span>
                <h3 className="mt-1 font-serif text-[clamp(2.1rem,6.5vw,3rem)] font-normal leading-none text-ink">
                  {m.label}
                </h3>
                {sheetLabel && (
                  <span className="mt-1.5 block font-serif text-xs text-ink-faint">
                    Listed as &ldquo;{sheetLabel}&rdquo; on the mess sheet
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 sm:max-w-[45%] sm:flex-col sm:items-end">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-divider bg-paper px-3 py-1 font-mono text-[0.62rem] uppercase tracking-label text-ink-soft">
                  <Clock className="h-3 w-3" aria-hidden />
                  {timing}
                </span>
                {badge && <BadgePill badge={badge} />}
                {dishes > 0 && (
                  <span className="font-mono text-[0.6rem] uppercase tracking-label text-ink-faint">
                    {dishes} {dishes === 1 ? "item" : "items"}
                    {view.kind === "sections" && view.sections.length > 1 && ` · ${view.sections.length} counters`}
                  </span>
                )}
              </div>
            </motion.header>

            {dessert && (
              <motion.div variants={item} className="mt-4 flex justify-center sm:justify-start">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/40 bg-terracotta/[0.07] px-3 py-1 font-mono text-[0.6rem] uppercase tracking-label text-terracotta-deep">
                  <CakeSlice className="h-3 w-3" aria-hidden />
                  Dessert · {dessert.text}
                </span>
              </motion.div>
            )}

            <span aria-hidden className="mb-5 mt-5 block h-px bg-gradient-to-r from-transparent via-divider to-transparent sm:mb-7 sm:mt-6" />

            {view.kind === "empty" && (
              <motion.p variants={item} className="py-10 text-center font-serif text-xl text-ink-soft">
                Nothing listed for this sitting.
              </motion.p>
            )}

            {view.kind === "list" && (
              <ol className="grid gap-2 sm:grid-cols-2 sm:gap-3" aria-label={`${m.label} items`}>
                {view.rows.map((r) => (
                  <DishRow key={`${r.slot}-${r.original}`} row={r} n={next()} accent={DEFAULT_ACCENT} boxed />
                ))}
              </ol>
            )}

            {view.kind === "sections" && (
              <>
                <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
                  {view.sections.map((s, i) => {
                    const wide = view.sections.length % 2 === 1 && i === view.sections.length - 1;
                    return (
                      <SectionCard key={s.title || "other"} title={s.title} wide={wide}>
                        {s.rows.map((r) => (
                          <DishRow key={`${r.slot}-${r.original}`} row={r} n={next()} accent={accentFor(s.title)} />
                        ))}
                      </SectionCard>
                    );
                  })}
                </div>
                {dessert && <DessertFeature row={dessert} />}
              </>
            )}

            {view.kind === "snacks" && (
              <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
                <SectionCard title="To eat">
                  {view.snack && <DishRow row={view.snack} n={next()} accent={DEFAULT_ACCENT} />}
                  {view.others.map((r) => (
                    <DishRow key={`${r.slot}-${r.original}`} row={r} n={next()} accent={DEFAULT_ACCENT} />
                  ))}
                </SectionCard>
                {view.beverages.length > 0 && (
                  <SectionCard title="To drink">
                    {view.beverages.map((r) => (
                      <DishRow key={`${r.slot}-${r.original}`} row={r} n={next()} accent={ACCENTS["North Indian"]} />
                    ))}
                  </SectionCard>
                )}
              </div>
            )}

            <motion.footer variants={item} className="mt-8 flex flex-col items-center gap-1 text-center">
              <span className="label !text-[0.58rem]">{footnote}</span>
              <span className="label !text-[0.58rem] sm:hidden">Swipe left or right for the next sitting</span>
            </motion.footer>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function SectionCard({ title, wide = false, children }: { title: string; wide?: boolean; children: ReactNode }) {
  const accent = accentFor(title);
  const count = Array.isArray(children) ? children.flat().filter(Boolean).length : children ? 1 : 0;
  return (
    <motion.section
      variants={group}
      aria-label={title || undefined}
      className={`rounded-[10px] border border-divider/70 bg-paper/45 p-1.5 transition-colors duration-300 hover:border-divider sm:p-2 ${
        wide ? "lg:col-span-2" : ""
      }`}
    >
      {title && (
        <h4 className="flex items-center gap-2.5 px-2.5 pb-1.5 pt-2 sm:px-3">
          <span aria-hidden className={`h-2 w-2 rotate-45 ${accent.dot}`} />
          <span className="font-serif text-[1.05rem] tracking-wide text-ink sm:text-lg">{title}</span>
          <span aria-hidden className="h-px flex-1 bg-divider/80" />
          <span className="font-mono text-[0.58rem] uppercase tracking-label text-ink-faint">{count}</span>
        </h4>
      )}
      <ol className={`grid ${wide ? "sm:grid-cols-2 lg:grid-cols-3" : ""}`}>{children}</ol>
    </motion.section>
  );
}

function DishRow({ row, n, accent, boxed = false }: { row: Row; n: number; accent: Accent; boxed?: boolean }) {
  const showSlot = row.slotLabel.toLowerCase() !== row.text.toLowerCase();
  const pill = row.tag && row.tag.kind !== "coffee" ? row.tag : null;
  const coffee = row.tag?.kind === "coffee" ? row.tag : null;

  return (
    <motion.li
      variants={item}
      className={`group relative flex items-start gap-3 overflow-hidden rounded-[8px] px-3 py-2.5 transition-[background-color,box-shadow,transform] duration-300 ease-calm sm:py-3 ${
        boxed
          ? "border border-divider/70 bg-paper/45 hover:-translate-y-0.5 hover:bg-paper-card hover:shadow-[0_8px_20px_-12px_rgba(31,27,22,0.35)]"
          : "hover:bg-paper-card hover:shadow-[0_6px_16px_-12px_rgba(31,27,22,0.35)]"
      }`}
    >
      <span
        aria-hidden
        className={`absolute inset-y-2 left-0 w-[3px] origin-center scale-y-0 rounded-full transition-transform duration-300 ease-calm group-hover:scale-y-100 ${accent.bar}`}
      />
      <span className="mt-[0.4rem] w-5 shrink-0 font-mono text-[0.6rem] text-ink-faint sm:w-6 sm:text-[0.62rem]">
        {String(n).padStart(2, "0")}
      </span>
      <div className="min-w-0 flex-1 transition-transform duration-300 ease-calm group-hover:translate-x-0.5">
        <span className="block break-words font-serif text-[clamp(1.05rem,3.8vw,1.25rem)] leading-snug text-ink">
          {row.text}
        </span>
        {row.accompaniment && (
          <span className="mt-0.5 block font-serif text-[0.92rem] leading-snug text-ink-soft">
            with {row.accompaniment}
          </span>
        )}
        <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.56rem] uppercase tracking-label text-ink-faint sm:text-[0.6rem]">
            <VegIndicator />
            {showSlot && <span>{row.slotLabel}</span>}
          </span>
          {pill && (
            <span
              className={`rounded-full border px-2 py-[1px] font-mono text-[0.54rem] uppercase tracking-label ${
                pill.kind === "seasonal" ? "border-saffron/70 text-[#8A6420]" : "border-terracotta/50 text-terracotta-deep"
              }`}
            >
              {pill.label}
            </span>
          )}
          {coffee && (
            <span className="font-mono text-[0.56rem] uppercase tracking-label text-ink-faint">{coffee.label}</span>
          )}
        </span>
      </div>
    </motion.li>
  );
}

function DessertFeature({ row }: { row: Row }) {
  return (
    <motion.aside
      variants={dessertIn}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.35, ease: EASE }}
      aria-label={`Dessert: ${row.text}`}
      className="shimmer relative mt-4 overflow-hidden rounded-[12px] border border-terracotta/35 px-5 py-6 shadow-[0_14px_34px_-18px_rgba(168,74,44,0.55)] sm:mt-5 sm:px-8 sm:py-7"
      style={{ background: "linear-gradient(125deg, #FCF0DA 0%, #F8E2C6 48%, #F2CFB6 100%)" }}
    >
      <CakeSlice
        aria-hidden
        strokeWidth={1}
        className="pointer-events-none absolute -bottom-8 -right-6 h-32 w-32 rotate-[-12deg] text-terracotta/[0.08] sm:h-40 sm:w-40"
      />
      <div className="relative flex items-center gap-4 sm:gap-6">
        <motion.span
          aria-hidden
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-terracotta text-paper-card shadow-[0_6px_16px_-6px_rgba(168,74,44,0.7)] sm:h-14 sm:w-14"
        >
          <CakeSlice className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.6} />
        </motion.span>
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-label text-terracotta-deep">
            <Sparkles className="h-3 w-3" aria-hidden />
            Dessert · sweet finish
          </span>
          <span className="mt-1 block break-words font-serif text-[clamp(1.6rem,5.2vw,2.4rem)] leading-[1.08] text-terracotta-deep">
            {row.text}
          </span>
        </div>
      </div>
    </motion.aside>
  );
}
