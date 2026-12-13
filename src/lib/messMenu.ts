import { WEEK1_ANCHOR_SUNDAY } from "@/config/menuConfig";
import { addDays, daysBetween, weekdayIndex } from "./date";
import { MEALS } from "./meals";
import type { MealKey } from "./types";

export type MenuJsonHostel = {
  id: string;
  name: string;
  menu: Record<string, Partial<Record<MealKey, string[]>>>;
};

export type MenuJson = {
  hostels: MenuJsonHostel[];
  mealTimings: Record<MealKey, string>;
};

export const DEFAULT_MEAL_TIMINGS: Record<MealKey, string> = {
  breakfast: "7:30–9:30 AM",
  lunch: "12:30–2:00 PM",
  snacks: "5:00–6:00 PM",
  dinner: "7:30–9:30 PM",
};

export const MEAL_PAGE_TIMINGS: Record<MealKey, string> = {
  breakfast: "7:30 AM to 9:30 AM",
  lunch: "12:30 PM to 2:00 PM",
  snacks: "5:00 PM to 6:00 PM",
  dinner: "7:30 PM to 9:30 PM",
};

export type ParsedTiming = {
  meal: MealKey;
  label: string;
  display: string;
  startLabel: string;
  endLabel: string;
  startMinutes: number;
  endMinutes: number;
  startSeconds: number;
  endSeconds: number;
};

function to24Minutes(hour: number, minute: number, meridiem: "AM" | "PM"): number {
  const h = (hour % 12) + (meridiem === "PM" ? 12 : 0);
  return h * 60 + minute;
}

function format12(hour24: number, minute: number): string {
  const mer = hour24 >= 12 ? "PM" : "AM";
  const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${h12}:${String(minute).padStart(2, "0")} ${mer}`;
}

/**
 * Parses timing strings such as "7:30–9:30 AM", "12:30–2:00 PM", or "7:30 AM – 9:30 AM".
 */
export function parseTimingRange(meal: MealKey, raw: string): ParsedTiming {
  const label = MEALS.find((m) => m.key === meal)?.label ?? meal;
  const cleaned = raw.trim();
  const m = cleaned.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?\s*[–—-]\s*(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) {
    // Fallback to default timing if malformed
    if (raw !== DEFAULT_MEAL_TIMINGS[meal]) {
      return parseTimingRange(meal, DEFAULT_MEAL_TIMINGS[meal]);
    }
    return {
      meal,
      label,
      display: cleaned,
      startLabel: cleaned,
      endLabel: cleaned,
      startMinutes: 0,
      endMinutes: 0,
      startSeconds: 0,
      endSeconds: 0,
    };
  }

  const sh = Number(m[1]);
  const sm = Number(m[2]);
  const sMerExplicit = m[3]?.toUpperCase() as "AM" | "PM" | undefined;
  const eh = Number(m[4]);
  const em = Number(m[5]);
  const eMer = m[6].toUpperCase() as "AM" | "PM";

  let sMer: "AM" | "PM" = sMerExplicit ?? eMer;
  // Handle "12:30–2:00 PM" (12:30 PM -> 2:00 PM) and "11:30–2:00 PM" (11:30 AM -> 2:00 PM)
  if (!sMerExplicit && eMer === "PM" && sh < 12 && sh > eh) {
    sMer = "AM";
  }

  const startMinutes = to24Minutes(sh, sm, sMer);
  const endMinutes = to24Minutes(eh, em, eMer);

  return {
    meal,
    label,
    display: cleaned,
    startLabel: format12(Math.floor(startMinutes / 60), startMinutes % 60),
    endLabel: format12(Math.floor(endMinutes / 60), endMinutes % 60),
    startMinutes,
    endMinutes,
    startSeconds: startMinutes * 60,
    endSeconds: endMinutes * 60,
  };
}

export type LiveMealStatus = {
  currentMeal: ParsedTiming | null;
  nextMeal: ParsedTiming;
  isTomorrow: boolean;
  secondsUntilNext: number;
};

/**
 * Computes current serving meal (if any), next upcoming meal, and exact seconds until next meal begins.
 */
export function computeLiveMealStatus(
  totalSeconds: number,
  mealTimings: Record<MealKey, string> = DEFAULT_MEAL_TIMINGS
): LiveMealStatus {
  const ranges = MEALS.map((m) => parseTimingRange(m.key, mealTimings[m.key] ?? DEFAULT_MEAL_TIMINGS[m.key]));

  let currentMeal: ParsedTiming | null = null;
  for (let i = 0; i < ranges.length; i++) {
    const r = ranges[i];
    if (totalSeconds >= r.startSeconds && totalSeconds < r.endSeconds) {
      currentMeal = r;
      const next = ranges[(i + 1) % ranges.length];
      const isTomorrow = i === ranges.length - 1;
      const secondsUntilNext = isTomorrow
        ? 86_400 - totalSeconds + next.startSeconds
        : next.startSeconds - totalSeconds;
      return { currentMeal, nextMeal: next, isTomorrow, secondsUntilNext };
    }
    if (totalSeconds < r.startSeconds) {
      return {
        currentMeal: null,
        nextMeal: r,
        isTomorrow: false,
        secondsUntilNext: r.startSeconds - totalSeconds,
      };
    }
  }

  const first = ranges[0];
  return {
    currentMeal: null,
    nextMeal: first,
    isTomorrow: true,
    secondsUntilNext: 86_400 - totalSeconds + first.startSeconds,
  };
}

export function formatCountdown(totalSeconds: number): { hours: string; minutes: string; seconds: string; text: string } {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  const hours = String(h).padStart(2, "0");
  const minutes = String(m).padStart(2, "0");
  const seconds = String(s).padStart(2, "0");
  const text = h > 0 ? `${hours}h ${minutes}m ${seconds}s` : `${minutes}m ${seconds}s`;
  return { hours, minutes, seconds, text };
}

/**
 * Resolves a hostel's day menu for any date (past or future):
 * 1. Uses an explicit date entry in `hostel.menu[dateKey]` if present.
 * 2. Otherwise maps `dateKey` onto the 14-day rotating cycle anchored at WEEK1_ANCHOR_SUNDAY.
 * 3. Falls back to matching the same weekday in `hostel.menu` if fewer than 14 days are defined.
 */
function resolveDayMenu(
  hostel: MenuJsonHostel | undefined,
  dateKey: string
): Partial<Record<MealKey, string[]>> | null {
  if (!hostel?.menu) return null;
  if (hostel.menu[dateKey]) return hostel.menu[dateKey];

  const keys = Object.keys(hostel.menu);
  if (keys.length === 0) return null;

  const daysSinceAnchor = daysBetween(WEEK1_ANCHOR_SUNDAY, dateKey);
  const cycleDay = ((daysSinceAnchor % 14) + 14) % 14;
  const cycleKey = addDays(WEEK1_ANCHOR_SUNDAY, cycleDay);
  if (hostel.menu[cycleKey]) return hostel.menu[cycleKey];

  const targetWeekday = weekdayIndex(dateKey);
  const sameWeekdayKey = keys.find((k) => weekdayIndex(k) === targetWeekday);
  if (sameWeekdayKey) return hostel.menu[sameWeekdayKey];

  return hostel.menu[keys[cycleDay % keys.length]] ?? null;
}

/** Returns a concise preview string for a hostel's lunch (or fallback meal) on a date. */
export function getHostelMealItems(
  menuData: MenuJson | null,
  hostelId: string,
  dateKey: string,
  meal: MealKey
): string[] | null {
  if (!menuData) return null;
  const hostel = menuData.hostels.find((h) => h.id === hostelId);
  const dayMenu = resolveDayMenu(hostel, dateKey);
  if (!dayMenu) return null;
  const items = dayMenu[meal];
  return Array.isArray(items) && items.length > 0 ? items : null;
}

export function hasHostelDateMenu(menuData: MenuJson | null, hostelId: string, dateKey: string): boolean {
  if (!menuData) return false;
  const hostel = menuData.hostels.find((h) => h.id === hostelId);
  const dayMenu = resolveDayMenu(hostel, dateKey);
  if (!dayMenu) return false;
  return MEALS.some((m) => Array.isArray(dayMenu[m.key]) && (dayMenu[m.key]?.length ?? 0) > 0);
}

export function getLunchPreview(menuData: MenuJson | null, hostelId: string, dateKey: string): string | null {
  const items = getHostelMealItems(menuData, hostelId, dateKey, "lunch");
  if (!items || items.length === 0) return null;
  const picks = items.slice(0, 3);
  if (picks.length === 1) return picks[0];
  if (picks.length === 2) return `${picks[0]} & ${picks[1]}`;
  return `${picks[0]}, ${picks[1]} & ${picks[2]}`;
}
