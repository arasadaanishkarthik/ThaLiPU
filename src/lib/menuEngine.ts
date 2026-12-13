/**
 * Pure menu logic: no React, no browser APIs. Everything the UI shows comes
 * through here, and src/lib/menuEngine.test.ts checks it against the sheet.
 */
import { addDays, daysBetween, monthOf, weekdayIndex, type ZonedClock } from "./date";
import { MEALS } from "./meals";
import type { DayKey, HostelMenuData, MealKey, MenuEntry, PeriodKey, Timing, TimingSet, WeekKey } from "./types";

export const DAY_KEYS: DayKey[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/* ───────────────────────── Week cycle ───────────────────────── */

export type CycleInfo = { week: WeekKey; weekNumber: 1 | 2; day: DayKey; cycleDay: number; daysSinceAnchor: number };

export function cycleInfo(dateKey: string, anchorSunday: string): CycleInfo {
  const daysSinceAnchor = daysBetween(anchorSunday, dateKey);
  const cycleDay = ((daysSinceAnchor % 14) + 14) % 14; // positive modulo: dates before the anchor work too
  const week: WeekKey = cycleDay < 7 ? "week1" : "week2";
  return { week, weekNumber: week === "week1" ? 1 : 2, day: DAY_KEYS[weekdayIndex(dateKey)], cycleDay, daysSinceAnchor };
}

export function cycleLabel(c: CycleInfo): string {
  return `Week ${c.weekNumber} · ${c.day[0].toUpperCase()}${c.day.slice(1)}`;
}

/* ───────────────────────── Seasons & drinks ───────────────────────── */

export function seasonPeriod(month: number, periods: Record<PeriodKey, number[]>): PeriodKey | null {
  for (const key of Object.keys(periods) as PeriodKey[]) if (periods[key].includes(month)) return key;
  return null;
}

/* ───────────────────────── Rows ───────────────────────── */

export type Tag = { kind: "seasonal" | "varies" | "coffee"; label: string };
export type Row = {
  slot: string;
  slotLabel: string;
  section?: string;
  text: string;
  /** Exactly as written on the sheet (before seasonal / drink resolution). */
  original: string;
  tag?: Tag;
  accompaniment?: string;
};

const SLOT_LABELS: [RegExp, string][] = [
  [/^Breakfast-Item \d \(North\)$/, "North"],
  [/^Breakfast-Item \d \(North or South\)$/, "North or South"],
  [/^Breakfast-Item \d \(South\)$/, "South"],
  [/^Healthy Option/, "Healthy option"],
  [/^Bread-Item/, "Bread"],
  [/^Hot Beverage/, "Hot beverage"],
  [/^Lentils/, "Lentils"],
  [/^Main Veg/, "Main veg"],
  [/^Staple Carbs/, "Staple"],
  [/^Indian Breads$/, "Breads"],
  [/^Beverage/, "Beverage"],
];
export function slotLabel(slot: string): string {
  for (const [re, label] of SLOT_LABELS) if (re.test(slot)) return label;
  return slot;
}

/**
 * Resolves one meal for a date: drops null items, fills in seasonal vegetables
 * for the date's season, and applies the snack drink rule.
 */
export function resolveEntries(data: HostelMenuData, dateKey: string, meal: MealKey, anchorSunday: string): Row[] {
  const c = cycleInfo(dateKey, anchorSunday);
  const entries: MenuEntry[] = data.menu?.[c.week]?.[c.day]?.[meal] ?? [];
  const month = monthOf(dateKey);
  const rows: Row[] = [];

  for (const e of entries) {
    if (e.item === null || e.item === undefined) continue; // "-" or "No" on the sheet
    const row: Row = { slot: e.slot, slotLabel: slotLabel(e.slot), section: e.section, text: e.item, original: e.item };

    if (e.seasonal) {
      const period = data.seasonPeriods ? seasonPeriod(month, data.seasonPeriods) : null;
      const veg = period && e.cuisine ? data.seasonalVegetables?.[e.cuisine]?.[meal]?.[`${c.week}-${c.day}`]?.[period] : undefined;
      if (veg) {
        row.text = veg;
        row.tag = { kind: "seasonal", label: "Seasonal" };
      } else {
        row.text = "Seasonal Vegetable";
        row.tag = { kind: "varies", label: "Varies — check at mess" };
      }
    }

    const rule = data.snackDrinkRule;
    if (meal === "snacks" && e.slot === "Beverage 2" && e.seasonalNote && rule?.coffeeMonths.includes(month)) {
      row.text = rule.replacement ?? "Coffee";
      row.tag = { kind: "coffee", label: "Coffee served Oct–Mar" };
    }

    rows.push(row);
  }
  return rows;
}

/* ───────────────────────── Views per meal ───────────────────────── */

export type Section = { title: string; rows: Row[] };
export type MealView =
  | { kind: "list"; rows: Row[] }
  | { kind: "sections"; sections: Section[]; dessert?: Row }
  | { kind: "snacks"; snack?: Row; others: Row[]; beverages: Row[] }
  | { kind: "empty" };

const SECTION_ORDER: Partial<Record<MealKey, string[]>> = {
  lunch: ["South Indian", "North Indian", "Bread & Salad"],
  dinner: ["South Indian", "North Indian", "Bread, Salad & Dessert"],
};

/** Attaches each "Accompaniment" to the item directly before it. */
function attachAccompaniments(rows: Row[]): Row[] {
  const out: Row[] = [];
  for (const r of rows) {
    const prev = out[out.length - 1];
    if (r.slot === "Accompaniment" && prev && !prev.accompaniment) prev.accompaniment = r.text;
    else out.push({ ...r });
  }
  return out;
}

export function buildMealView(data: HostelMenuData, dateKey: string, meal: MealKey, anchorSunday: string): MealView {
  const rows = resolveEntries(data, dateKey, meal, anchorSunday);
  if (rows.length === 0) return { kind: "empty" };

  if (meal === "breakfast") return { kind: "list", rows: attachAccompaniments(rows) };

  if (meal === "snacks") {
    const grouped = attachAccompaniments(rows);
    const snack = grouped.find((r) => r.slot === "Snack");
    const beverages = grouped.filter((r) => r.slot.startsWith("Beverage"));
    const others = grouped.filter((r) => r !== snack && !beverages.includes(r));
    return { kind: "snacks", snack, others, beverages };
  }

  // lunch / dinner
  const dessert = meal === "dinner" ? rows.find((r) => r.slot === "Dessert") : undefined;
  const rest = rows.filter((r) => r !== dessert);
  const order = SECTION_ORDER[meal] ?? [];
  const titles = [...order, ...new Set(rest.map((r) => r.section ?? "").filter((t) => t && !order.includes(t)))];
  const sections = titles
    .map((title) => ({ title, rows: rest.filter((r) => r.section === title) }))
    .filter((s) => s.rows.length > 0);
  const unsectioned = rest.filter((r) => !r.section);
  if (unsectioned.length) sections.push({ title: "", rows: unsectioned });
  return { kind: "sections", sections, dessert };
}

/* ───────────────────────── Timings ───────────────────────── */

export function isSundayOrHoliday(dateKey: string, holidays: readonly string[]): boolean {
  return weekdayIndex(dateKey) === 0 || holidays.includes(dateKey);
}

export function timingsFor(data: HostelMenuData, dateKey: string, holidays: readonly string[]): { set: "workingDays" | "sundaysHolidays"; timings: TimingSet } {
  const set = isSundayOrHoliday(dateKey, holidays) ? "sundaysHolidays" : "workingDays";
  return { set, timings: data.timings[set] };
}

export function formatTiming(t: Timing | undefined): string {
  return t ? `${t.start} – ${t.end}` : "";
}

/** "07:30 PM" → minutes since midnight. */
export function clockToMinutes(s: string): number | null {
  const m = s.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  const h = Number(m[1]) % 12 + (m[3].toUpperCase() === "PM" ? 12 : 0);
  return h * 60 + Number(m[2]);
}

/* ───────────────────────── Live state ───────────────────────── */

export type LiveState = { date: string; meal: MealKey; status: "serving" | "next"; startsAt: string };

/**
 * What to show when a student opens the page right now:
 * the meal being served, else the next meal today, else tomorrow's breakfast.
 */
export function liveState(data: HostelMenuData, now: { key: string; minutes: number }, holidays: readonly string[]): LiveState {
  const { timings } = timingsFor(data, now.key, holidays);
  for (const { key } of MEALS) {
    const t = timings[key];
    const start = clockToMinutes(t.start);
    const end = clockToMinutes(t.end);
    if (start === null || end === null) continue;
    if (now.minutes >= start && now.minutes < end) return { date: now.key, meal: key, status: "serving", startsAt: t.start };
    if (now.minutes < start) return { date: now.key, meal: key, status: "next", startsAt: t.start };
  }
  const tomorrow = addDays(now.key, 1);
  return { date: tomorrow, meal: "breakfast", status: "next", startsAt: timingsFor(data, tomorrow, holidays).timings.breakfast.start };
}

export type DetailedLiveStatus = {
  currentMeal: { meal: MealKey; label: string; timing: string; startLabel: string; endLabel: string } | null;
  nextMeal: { meal: MealKey; label: string; timing: string; startLabel: string; date: string; isTomorrow: boolean };
  secondsUntilNext: number;
};

/** Exact second-level status and countdown against the hostel's workingDays / sundaysHolidays timings. */
export function detailedLiveStatus(
  data: HostelMenuData,
  clock: ZonedClock,
  holidays: readonly string[]
): DetailedLiveStatus {
  const { timings } = timingsFor(data, clock.key, holidays);
  const ranges = MEALS.map((m) => {
    const t = timings[m.key];
    const startMin = clockToMinutes(t.start) ?? 0;
    const endMin = clockToMinutes(t.end) ?? 0;
    return {
      meal: m.key,
      label: m.label,
      timing: formatTiming(t),
      startLabel: t.start,
      endLabel: t.end,
      startSeconds: startMin * 60,
      endSeconds: endMin * 60,
    };
  });

  for (let i = 0; i < ranges.length; i++) {
    const r = ranges[i];
    if (clock.totalSeconds >= r.startSeconds && clock.totalSeconds < r.endSeconds) {
      const nextIdx = (i + 1) % ranges.length;
      const isTomorrow = i === ranges.length - 1;
      const nextDate = isTomorrow ? addDays(clock.key, 1) : clock.key;
      const nextTiming = isTomorrow
        ? timingsFor(data, nextDate, holidays).timings.breakfast
        : timings[ranges[nextIdx].meal];
      const nextStartSec = (clockToMinutes(nextTiming.start) ?? 0) * 60;
      const secondsUntilNext = isTomorrow
        ? 86_400 - clock.totalSeconds + nextStartSec
        : nextStartSec - clock.totalSeconds;

      return {
        currentMeal: {
          meal: r.meal,
          label: r.label,
          timing: r.timing,
          startLabel: r.startLabel,
          endLabel: r.endLabel,
        },
        nextMeal: {
          meal: ranges[nextIdx].meal,
          label: ranges[nextIdx].label,
          timing: formatTiming(nextTiming),
          startLabel: nextTiming.start,
          date: nextDate,
          isTomorrow,
        },
        secondsUntilNext,
      };
    }

    if (clock.totalSeconds < r.startSeconds) {
      return {
        currentMeal: null,
        nextMeal: {
          meal: r.meal,
          label: r.label,
          timing: r.timing,
          startLabel: r.startLabel,
          date: clock.key,
          isTomorrow: false,
        },
        secondsUntilNext: r.startSeconds - clock.totalSeconds,
      };
    }
  }

  const tomorrow = addDays(clock.key, 1);
  const tomBreakfast = timingsFor(data, tomorrow, holidays).timings.breakfast;
  const tomStartSec = (clockToMinutes(tomBreakfast.start) ?? 0) * 60;
  return {
    currentMeal: null,
    nextMeal: {
      meal: "breakfast",
      label: "Breakfast",
      timing: formatTiming(tomBreakfast),
      startLabel: tomBreakfast.start,
      date: tomorrow,
      isTomorrow: true,
    },
    secondsUntilNext: 86_400 - clock.totalSeconds + tomStartSec,
  };
}

/* ───────────────────────── Small helpers ───────────────────────── */

/** Concise dish list for a given meal on a date (used in dashboard live previews). */
export function mealHighlights(data: HostelMenuData, dateKey: string, meal: MealKey, anchorSunday: string): string | null {
  const rows = resolveEntries(data, dateKey, meal, anchorSunday);
  let picked: Row[];
  if (meal === "breakfast") {
    picked = rows.filter((r) => r.slot.startsWith("Breakfast-Item"));
  } else if (meal === "snacks") {
    picked = rows.filter((r) => r.slot === "Snack" || r.slot === "Beverage 1" || r.slot === "Beverage 2");
  } else {
    picked = rows.filter((r) => r.slotLabel === "Main veg" || r.slotLabel === "Lentils");
  }
  const names = (picked.length ? picked : rows).slice(0, 3).map((r) => r.text);
  if (!names.length) return null;
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]}, ${names[1]}`;
  return `${names[0]}, ${names[1]}, ${names[2]}`;
}

export type LivePreview = {
  prefix: string;
  mealLabel: string;
  dishes: string;
  isServing: boolean;
  fullText: string;
};

/** Live preview line for dashboard cards, e.g. "Serving now · Lunch: Chana Masala, Baingan Bharta". */
export function liveMealPreview(
  data: HostelMenuData,
  now: { key: string; minutes: number },
  anchorSunday: string,
  holidays: readonly string[]
): LivePreview | null {
  const live = liveState(data, now, holidays);
  const mealLabel = MEALS.find((m) => m.key === live.meal)?.label ?? live.meal;
  const dishes = mealHighlights(data, live.date, live.meal, anchorSunday);
  if (!dishes) return null;
  const prefix =
    live.status === "serving"
      ? "Serving now"
      : live.date === now.key
        ? "Up next"
        : "Tomorrow";
  return {
    prefix,
    mealLabel,
    dishes,
    isServing: live.status === "serving",
    fullText: `${prefix} · ${mealLabel}: ${dishes}`,
  };
}

/** A short "today's lunch" hint for dashboard cards: the main dishes, as written. */
export function lunchHint(data: HostelMenuData, dateKey: string, anchorSunday: string): string | null {
  const rows = resolveEntries(data, dateKey, "lunch", anchorSunday).filter((r) => r.slotLabel === "Main veg" || r.slotLabel === "Lentils");
  const picks = rows.slice(0, 3).map((r) => r.text);
  if (!picks.length) return null;
  return picks.length > 1 ? `${picks.slice(0, -1).join(", ")} & ${picks[picks.length - 1]}` : picks[0];
}
