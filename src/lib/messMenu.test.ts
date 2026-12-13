import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { HOSTELS } from "@/config/hostels";
import { zonedClock } from "./date";
import {
  DEFAULT_MEAL_TIMINGS,
  computeLiveMealStatus,
  formatCountdown,
  getHostelMealItems,
  getLunchPreview,
  hasHostelDateMenu,
  parseTimingRange,
  type MenuJson,
} from "./messMenu";

const menuPath = path.join(process.cwd(), "public", "data", "menu.json");
const menuData = JSON.parse(fs.readFileSync(menuPath, "utf8")) as MenuJson;

describe("public/data/menu.json", () => {
  it("contains all 10 configured hostels", () => {
    expect(menuData.hostels).toHaveLength(HOSTELS.length);
    expect(menuData.hostels.map((h) => h.id)).toEqual(HOSTELS.map((h) => h.id));
  });

  it("includes a full 14-day rotating cycle with all 4 meals for every hostel", () => {
    for (const h of menuData.hostels) {
      const days = Object.keys(h.menu);
      expect(days.length).toBeGreaterThanOrEqual(14);
      for (const d of days) {
        expect(h.menu[d].breakfast?.length).toBeGreaterThan(0);
        expect(h.menu[d].lunch?.length).toBeGreaterThan(0);
        expect(h.menu[d].snacks?.length).toBeGreaterThan(0);
        expect(h.menu[d].dinner?.length).toBeGreaterThan(0);
      }
    }
  });

  it("has varied food combinations across hostels", () => {
    const lunches = new Set(menuData.hostels.map((h) => getLunchPreview(menuData, h.id, "2026-12-13")));
    expect(lunches.size).toBeGreaterThan(3);
  });

  it("rotates menus seamlessly for previous days and dates beyond 10+ days", () => {
    // 2026-12-10 (3 days before anchor) and 2026-12-27 (14 days after anchor) and 2027-01-15
    expect(hasHostelDateMenu(menuData, "h1", "2026-12-10")).toBe(true);
    expect(hasHostelDateMenu(menuData, "h1", "2026-12-27")).toBe(true);
    expect(hasHostelDateMenu(menuData, "h1", "2027-01-15")).toBe(true);
    expect(getHostelMealItems(menuData, "h1", "2026-12-27", "lunch")).toEqual(
      getHostelMealItems(menuData, "h1", "2026-12-13", "lunch")
    );
    expect(getHostelMealItems(menuData, "h1", "2026-12-28", "breakfast")).toEqual(
      getHostelMealItems(menuData, "h1", "2026-12-14", "breakfast")
    );
  });

  it("returns false / null only when a hostel has no menu published", () => {
    const emptyMenu: MenuJson = {
      hostels: [{ id: "h99", name: "Hostel 99", menu: {} }],
      mealTimings: menuData.mealTimings,
    };
    expect(hasHostelDateMenu(emptyMenu, "h99", "2026-12-13")).toBe(false);
    expect(getHostelMealItems(emptyMenu, "h99", "2026-12-13", "lunch")).toBeNull();
  });
});

describe("timing & live meal status (IST)", () => {
  it("parses default meal timings accurately", () => {
    const b = parseTimingRange("breakfast", DEFAULT_MEAL_TIMINGS.breakfast);
    expect(b.startMinutes).toBe(7 * 60 + 30);
    expect(b.endMinutes).toBe(9 * 60 + 30);

    const l = parseTimingRange("lunch", DEFAULT_MEAL_TIMINGS.lunch);
    expect(l.startMinutes).toBe(12 * 60 + 30);
    expect(l.endMinutes).toBe(14 * 60);

    const s = parseTimingRange("snacks", DEFAULT_MEAL_TIMINGS.snacks);
    expect(s.startMinutes).toBe(17 * 60);
    expect(s.endMinutes).toBe(18 * 60);

    const d = parseTimingRange("dinner", DEFAULT_MEAL_TIMINGS.dinner);
    expect(d.startMinutes).toBe(19 * 60 + 30);
    expect(d.endMinutes).toBe(21 * 60 + 30);
  });

  it("calculates IST clock seconds accurately", () => {
    // 2026-12-13T06:10:40Z -> 11:40:40 AM IST
    const c = zonedClock(new Date("2026-12-13T06:10:40Z"));
    expect(c.key).toBe("2026-12-13");
    expect(c.hours12).toBe(11);
    expect(c.minutes).toBe(40);
    expect(c.seconds).toBe(40);
    expect(c.ampm).toBe("AM");
  });

  it("detects between-meals state and countdown until Lunch", () => {
    const c = zonedClock(new Date("2026-12-13T06:10:40Z")); // 11:40:40 AM IST
    const status = computeLiveMealStatus(c.totalSeconds, menuData.mealTimings);
    expect(status.currentMeal).toBeNull();
    expect(status.nextMeal.meal).toBe("lunch");
    expect(status.isTomorrow).toBe(false);
    expect(formatCountdown(status.secondsUntilNext).text).toBe("49m 20s");
  });

  it("detects Serving Now during Lunch and countdown to Snacks", () => {
    const c = zonedClock(new Date("2026-12-13T07:30:00Z")); // 1:00:00 PM IST
    const status = computeLiveMealStatus(c.totalSeconds, menuData.mealTimings);
    expect(status.currentMeal?.meal).toBe("lunch");
    expect(status.nextMeal.meal).toBe("snacks");
    expect(formatCountdown(status.secondsUntilNext).text).toBe("04h 00m 00s");
  });

  it("wraps to tomorrow's Breakfast after Dinner", () => {
    const c = zonedClock(new Date("2026-12-13T16:30:00Z")); // 10:00:00 PM IST
    const status = computeLiveMealStatus(c.totalSeconds, menuData.mealTimings);
    expect(status.currentMeal).toBeNull();
    expect(status.nextMeal.meal).toBe("breakfast");
    expect(status.isTomorrow).toBe(true);
    expect(formatCountdown(status.secondsUntilNext).text).toBe("09h 30m 00s");
  });
});
