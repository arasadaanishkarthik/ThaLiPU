/**
 * Date helpers. A date is always a "YYYY-MM-DD" key. Arithmetic is done on
 * UTC-midnight Date objects so it never depends on the browser's timezone.
 * "Today" and "now" are read in the configured TIMEZONE (Asia/Kolkata).
 */
import { TIMEZONE } from "@/config/menuConfig";

const DAY_MS = 86_400_000;
const pad = (n: number) => String(n).padStart(2, "0");

export function fromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
export function toKey(d: Date): string {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
export function keyOf(y: number, m: number, d: number): string {
  return toKey(new Date(Date.UTC(y, m - 1, d)));
}
export function addDays(key: string, n: number): string {
  return toKey(new Date(fromKey(key).getTime() + n * DAY_MS));
}
/** Whole days from a to b (negative if b is before a). */
export function daysBetween(a: string, b: string): number {
  return Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / DAY_MS);
}
export function weekdayIndex(key: string): number {
  return fromKey(key).getUTCDay(); // 0 = Sunday
}
export function monthOf(key: string): number {
  return Number(key.slice(5, 7)); // 1–12
}
export function isValidKey(key: string | null | undefined): key is string {
  if (!key || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  return toKey(fromKey(key)) === key;
}

/** Date key and minutes-since-midnight for an instant, in the given timezone. */
export function zonedNow(now: Date = new Date(), timeZone: string = TIMEZONE): { key: string; minutes: number } {
  const c = zonedClock(now, timeZone);
  return { key: c.key, minutes: c.totalMinutes };
}

export type ZonedClock = {
  key: string;
  hours24: number;
  hours12: number;
  minutes: number;
  seconds: number;
  ampm: "AM" | "PM";
  totalMinutes: number;
  totalSeconds: number;
};

/** Full date + second-level clock reading in the given timezone (Asia/Kolkata by default). */
export function zonedClock(now: Date = new Date(), timeZone: string = TIMEZONE): ZonedClock {
  const parts = formatter(`clock:${timeZone}`, () =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
  ).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  const hours24 = Number(get("hour")) % 24;
  const minutes = Number(get("minute"));
  const seconds = Number(get("second"));
  const ampm: "AM" | "PM" = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const totalMinutes = hours24 * 60 + minutes;
  const totalSeconds = totalMinutes * 60 + seconds;
  return {
    key: `${get("year")}-${get("month")}-${get("day")}`,
    hours24,
    hours12,
    minutes,
    seconds,
    ampm,
    totalMinutes,
    totalSeconds,
  };
}
export function todayKey(now: Date = new Date()): string {
  return zonedNow(now).key;
}

/**
 * Building an Intl.DateTimeFormat is slow (toLocaleDateString builds one per call),
 * and the date strip formats dozens of days per render, so formatters are reused.
 */
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(id: string, make: () => Intl.DateTimeFormat): Intl.DateTimeFormat {
  let fmtr = formatters.get(id);
  if (!fmtr) formatters.set(id, (fmtr = make()));
  return fmtr;
}

const f = (key: string, opts: Intl.DateTimeFormatOptions) =>
  formatter(JSON.stringify(opts), () => new Intl.DateTimeFormat("en-IN", { ...opts, timeZone: "UTC" })).format(fromKey(key));
export const fmt = {
  weekdayShort: (k: string) => f(k, { weekday: "short" }),
  weekdayLong: (k: string) => f(k, { weekday: "long" }),
  dayNum: (k: string) => String(fromKey(k).getUTCDate()),
  monthShort: (k: string) => f(k, { month: "short" }),
  long: (k: string) => f(k, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  monthYear: (y: number, m: number) => f(keyOf(y, m, 1), { month: "long", year: "numeric" }),
};

export function relativeLabel(key: string, today: string): string | null {
  if (key === today) return "Today";
  if (key === addDays(today, 1)) return "Tomorrow";
  if (key === addDays(today, -1)) return "Yesterday";
  return null;
}
