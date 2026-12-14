"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bookmark, BookmarkCheck, Download, FileText, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import DateStrip from "./DateStrip";
import MealTabs, { type Badge } from "./MealTabs";
import MenuList from "./MenuList";
import EmptyState from "./EmptyState";
import ErrorBoundary from "./ErrorBoundary";
import NotesFooter from "./NotesFooter";
import MessServices from "./MessServices";
import Footer from "./Footer";
import type { HostelConfig } from "@/config/hostels";
import { HOLIDAYS, WEEK1_ANCHOR_SUNDAY } from "@/config/menuConfig";
import { fmt, relativeLabel, zonedNow } from "@/lib/date";
import { MEALS } from "@/lib/meals";
import { withBasePath } from "@/lib/paths";
import { hostelImage } from "@/lib/hostelImages";
import HostelPicture from "./HostelPicture";
import {
  buildMealView,
  cycleInfo,
  cycleLabel,
  formatTiming,
  liveState,
  timingsFor,
  type LiveState,
  type MealView,
} from "@/lib/menuEngine";
import type { HostelDataState } from "@/lib/useHostelData";
import type { MealKey } from "@/lib/types";
import { useNow } from "@/lib/useNow";

type Props = {
  hostel: HostelConfig;
  index: number;
  state: HostelDataState;
  /** null = automatic (today, or tomorrow after dinner); string = chosen date. */
  date: string | null;
  isDefault: boolean;
  onSetDefault: () => void;
  onClearDefault: () => void;
  onDateChange: (key: string) => void;
  onBack: () => void;
};

const EASE = [0.22, 1, 0.36, 1] as const;

export default function HostelPage({
  hostel,
  index,
  state,
  date,
  isDefault,
  onSetDefault,
  onClearDefault,
  onDateChange,
  onBack,
}: Props) {
  // Only meal status depends on the clock here, so a coarse tick is enough.
  const now = useNow(15000);
  const zoned = useMemo(() => zonedNow(now ?? new Date()), [now]);
  const today = zoned.key;
  const data = state.status === "ready" ? state.data : null;

  const live: LiveState | null = useMemo(() => {
    if (!data) return null;
    try {
      return liveState(data, zoned, HOLIDAYS);
    } catch {
      return null;
    }
  }, [data, zoned]);

  const effectiveDate = date ?? live?.date ?? today;

  const [meal, setMeal] = useState<MealKey>("breakfast");
  const [direction, setDirection] = useState(1);
  const [pdfOpen, setPdfOpen] = useState(false);
  const initialised = useRef(false);
  /** Below-the-fold sections mount after the open transition so it stays smooth. */
  const [settled, setSettled] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const num = String(index + 1).padStart(2, "0");

  // Auto-select the meal being served now (or next meal) when opening today/live date.
  useEffect(() => {
    if (initialised.current || !live) return;
    initialised.current = true;
    if (date === null || date === live.date) {
      setMeal(live.meal);
    }
  }, [live, date]);

  useEffect(() => {
    const t = setTimeout(() => setSettled(true), 450);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    // Focus on the next frame: focusing during mount forced a synchronous layout.
    const raf = requestAnimationFrame(() => rootRef.current?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (pdfOpen) setPdfOpen(false);
        else onBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    };
  }, [onBack, pdfOpen]);

  const cycle = cycleInfo(effectiveDate, WEEK1_ANCHOR_SUNDAY);
  const timing = data ? timingsFor(data, effectiveDate, HOLIDAYS) : null;
  const timingText = Object.fromEntries(
    MEALS.map((m) => [m.key, timing ? formatTiming(timing.timings[m.key]) : ""])
  ) as Record<MealKey, string>;

  const shortTimingText = Object.fromEntries(
    MEALS.map((m) => [
      m.key,
      timing
        ? `${timing.timings[m.key].start.replace(/\s*(AM|PM)$/i, "")}–${timing.timings[m.key].end}`
        : "",
    ])
  ) as Record<MealKey, string>;

  const badges: Partial<Record<MealKey, Badge>> = {};
  if (live && live.date === effectiveDate) {
    badges[live.meal] =
      live.status === "serving"
        ? { kind: "serving", text: "Serving now" }
        : {
            kind: "next",
            text: `${live.date === today ? "Up next" : "Tomorrow"} · starts ${live.startsAt.replace(/^0/, "")}`,
          };
  }

  let view: MealView | null = null;
  if (data) {
    try {
      view = buildMealView(data, effectiveDate, meal, WEEK1_ANCHOR_SUNDAY);
    } catch (e) {
      console.error("[thalipu] could not build view", e);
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
  const services = data?.messServices2026_27;
  const pdfHref = hostel.officialPdf ? withBasePath(hostel.officialPdf) : null;
  const headerImage = hostelImage(hostel.image) ? hostel.image : null;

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
        <header
          className={
            headerImage
              ? "relative mb-6 mt-4 flex min-h-[17rem] items-end gap-4 overflow-hidden rounded-[14px] bg-ink px-5 pb-6 pt-16 shadow-[0_18px_40px_-20px_rgba(31,27,22,0.6)] sm:mb-8 sm:mt-6 sm:min-h-[22rem] sm:gap-8 sm:px-9 sm:pb-9 lg:min-h-[24rem]"
              : "flex items-end gap-4 pb-6 pt-5 sm:gap-8 sm:pb-9 sm:pt-10"
          }
        >
          {headerImage && (
            <>
              <motion.span
                aria-hidden
                initial={{ scale: 1.08 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.6, ease: EASE }}
                className="pointer-events-none absolute inset-0"
              >
                <HostelPicture image={headerImage} sizes="100vw" priority position="object-[center_35%]" />
              </motion.span>
              <span aria-hidden className="photo-scrim pointer-events-none absolute inset-0" />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-[14px] ring-1 ring-inset ring-white/10"
              />
            </>
          )}
          <span
            aria-hidden
            className={`relative z-10 font-serif text-[clamp(3.25rem,14vw,7.5rem)] font-normal leading-[0.8] tracking-tight ${
              headerImage ? "text-saffron-soft" : "text-terracotta"
            }`}
          >
            {num}
          </span>
          <div className={`relative z-10 min-w-0 pb-0.5 sm:pb-1 ${headerImage ? "text-on-photo" : ""}`}>
            <span className={`label ${headerImage ? "!text-paper/80" : ""}`}>No. {num} &middot; Mess</span>
            <h1
              className={`mt-1 font-serif text-[clamp(1.75rem,7vw,3.5rem)] leading-[1.04] tracking-[-0.01em] ${
                headerImage ? "text-paper-card" : "text-ink"
              }`}
            >
              {hostel.name}
            </h1>
            {data && (
              <>
                <p
                  className={`mt-1.5 font-serif text-[clamp(0.95rem,3vw,1.125rem)] sm:mt-2 ${
                    headerImage ? "text-paper/90" : "text-ink-soft"
                  }`}
                >
                  {rel ? `${rel}, ` : ""}
                  {fmt.long(effectiveDate)}
                </p>
                <p className={`label mt-2 flex flex-wrap gap-x-3 gap-y-1 ${headerImage ? "!text-paper/75" : ""}`}>
                  <span className={headerImage ? "!text-paper-card" : "!text-ink"}>{cycleLabel(cycle)}</span>
                  {timing?.set === "sundaysHolidays" && <span>Sunday / holiday timings</span>}
                </p>
              </>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {isDefault ? (
                <>
                  <span
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[0.65rem] uppercase tracking-label ${
                      headerImage
                        ? "border-saffron-soft/60 bg-ink/60 text-saffron-soft"
                        : "border-terracotta/40 bg-terracotta/10 text-terracotta"
                    }`}
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden />
                    Default hostel
                  </span>
                  <button
                    type="button"
                    onClick={onClearDefault}
                    className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-label transition-colors ${
                      headerImage
                        ? "border-white/30 bg-ink/55 text-paper/90 hover:border-paper-card hover:text-paper-card"
                        : "border-divider bg-paper-card text-ink-soft hover:border-ink hover:text-ink"
                    }`}
                  >
                    <X className="h-3 w-3" aria-hidden />
                    Remove
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onSetDefault}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[0.65rem] uppercase tracking-label transition-colors ${
                    headerImage
                      ? "border-white/35 bg-ink/55 text-paper-card hover:border-saffron-soft hover:bg-ink/60 hover:text-saffron-soft"
                      : "border-divider bg-paper-card text-ink hover:border-terracotta/60 hover:text-terracotta"
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden />
                  Set as default hostel
                </button>
              )}
            </div>
          </div>
        </header>

        {state.status === "none" && (
          <div className="card-paper mx-auto w-full max-w-4xl rounded-[6px] border border-divider">
            <EmptyState
              eyebrow="Coming soon"
              title="Menu for this hostel will be published soon."
              message="Only menus published by the mess appear here. Please check back later."
            />
          </div>
        )}

        {state.status === "error" && (
          <div className="card-paper mx-auto w-full max-w-4xl rounded-[6px] border border-divider">
            <EmptyState
              eyebrow="Something went wrong"
              title="We couldn’t load this menu right now."
              message="Please refresh the page in a moment. If it keeps happening, check the printed sheet at the mess."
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

        {data && (
          <>
            <section aria-label="Date selector" className="border-t border-divider pt-5">
              <DateStrip selected={effectiveDate} today={today} hasData={() => true} onChange={onDateChange} />
            </section>

            <section aria-label="Meals" className="mt-6 sm:mt-8">
              <MealTabs
                selected={meal}
                onSelect={selectMeal}
                timings={timingText}
                shortTimings={shortTimingText}
                badges={badges}
              />

              <div className="mt-5 sm:mt-7">
                <ErrorBoundary
                  resetKey={`${effectiveDate}:${meal}`}
                  fallback={
                    <div className="card-paper mx-auto w-full max-w-4xl rounded-[6px] border border-divider">
                      <EmptyState title="This meal couldn’t be displayed." message="Please check the printed sheet at the mess." />
                    </div>
                  }
                >
                  {view ? (
                    <MenuList
                      meal={meal}
                      view={view}
                      timing={timingText[meal]}
                      sheetLabel={timing?.timings[meal]?.sheetLabel}
                      badge={badges[meal]}
                      direction={direction}
                      panelKey={`${effectiveDate}:${meal}`}
                      footnote={`${hostel.name} · ${cycleLabel(cycle)}`}
                      onSwipe={swipe}
                    />
                  ) : (
                    <div className="card-paper mx-auto w-full max-w-4xl rounded-[6px] border border-divider">
                      <EmptyState title="This meal couldn’t be displayed." message="Please check the printed sheet at the mess." />
                    </div>
                  )}
                </ErrorBoundary>
              </div>

              <p className="mt-5 text-center font-serif text-sm text-ink-faint">
                Menu approved by the Mess Student Representative Committee. Items may change if unavailable.
              </p>

              {pdfHref && (
                <div className="mx-auto mt-7 flex max-w-2xl flex-col items-center gap-3 border-y border-divider py-5 text-center">
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {/* Desktop: opens full-screen PDF modal */}
                    <button
                      type="button"
                      onClick={() => setPdfOpen(true)}
                      className="hidden min-h-[44px] items-center gap-2 rounded-full border border-ink bg-paper-card px-5 py-2 font-mono text-[0.68rem] uppercase tracking-label text-ink transition-colors hover:bg-ink hover:text-paper md:inline-flex"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden />
                      View official timetable (PDF)
                    </button>

                    {/* Mobile: opens PDF directly in a new tab */}
                    <a
                      href={pdfHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ink bg-paper-card px-5 py-2 font-mono text-[0.68rem] uppercase tracking-label text-ink transition-colors hover:bg-ink hover:text-paper md:hidden"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden />
                      View official timetable (PDF)
                    </a>

                    <a
                      href={pdfHref}
                      download="boys-hostel-official-menu.pdf"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-divider bg-paper-card px-4 py-2 font-mono text-[0.65rem] uppercase tracking-label text-ink-soft transition-colors hover:border-ink hover:text-ink"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden />
                      Download PDF
                    </a>
                  </div>
                  <p className="font-serif text-xs text-ink-faint">
                    Source: Boys Hostel Mess Menu, approved by the Mess Student Representative Committee.
                  </p>
                </div>
              )}
            </section>

            {settled && data.notes && data.notes.length > 0 && (
              <div className="mt-12 [contain-intrinsic-size:auto_600px] [content-visibility:auto]">
                <NotesFooter notes={data.notes} />
              </div>
            )}

            {settled && services && (
              <div className="[contain-intrinsic-size:auto_1200px] [content-visibility:auto]">
                <ErrorBoundary resetKey={hostel.id} fallback={null}>
                  <MessServices services={services} />
                </ErrorBoundary>
              </div>
            )}
          </>
        )}

        {settled && <Footer />}
      </motion.div>

      <AnimatePresence>
        {pdfOpen && pdfHref && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="Official Boys Hostel Mess Menu PDF"
            className="fixed inset-0 z-50 flex flex-col bg-ink/80 p-4 sm:p-6"
          >
            <div className="flex items-center justify-between gap-4 rounded-t-[6px] border border-divider bg-paper px-5 py-3">
              <div className="min-w-0">
                <span className="label block">Official Timetable</span>
                <p className="truncate font-serif text-lg text-ink">
                  {hostel.name} &mdash; Boys Hostel Mess Menu
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <a
                  href={pdfHref}
                  download="boys-hostel-official-menu.pdf"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-divider bg-paper-card px-4 py-2 font-mono text-[0.65rem] uppercase tracking-label text-ink transition-colors hover:border-ink"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden />
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => setPdfOpen(false)}
                  aria-label="Close official timetable modal"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-divider bg-paper-card text-ink transition-colors hover:border-ink"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden rounded-b-[6px] border-x border-b border-divider bg-paper-card">
              <iframe
                src={pdfHref}
                title="Boys Hostel Mess Menu Official PDF"
                className="h-full w-full"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
