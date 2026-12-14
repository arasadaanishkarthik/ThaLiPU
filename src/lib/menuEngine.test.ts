import { describe, expect, it } from "vitest";
import raw from "@/data/menus/boys-hostel-menu.json";
import { getMenuForHostel, hostels, menus } from "@/data/hostels";
import { WEEK1_ANCHOR_SUNDAY } from "@/config/menuConfig";
import { buildMealView, cycleInfo, formatTiming, liveMealPreview, liveState, resolveEntries, timingsFor } from "./menuEngine";
import { zonedNow } from "./date";
import type { HostelMenuData } from "./types";

const data = raw as unknown as HostelMenuData;
const ANCHOR = "2026-12-13";
const texts = (date: string, meal: Parameters<typeof resolveEntries>[2]) => resolveEntries(data, date, meal, ANCHOR).map((r) => r.text);
const row = (date: string, meal: Parameters<typeof resolveEntries>[2], slot: string, section?: string) =>
  resolveEntries(data, date, meal, ANCHOR).find((r) => r.slot === slot && (!section || r.section === section));

describe("config & shared hostel registry", () => {
  it("anchor is a Sunday", () => {
    expect(cycleInfo(WEEK1_ANCHOR_SUNDAY, WEEK1_ANCHOR_SUNDAY).day).toBe("sunday");
  });

  it("configured anchor puts Mon 2026-12-14 on Week 2 (breakfast has Minapa Punugulu)", () => {
    expect(cycleInfo("2026-12-14", WEEK1_ANCHOR_SUNDAY).week).toBe("week2");
    const breakfast = resolveEntries(data, "2026-12-14", "breakfast", WEEK1_ANCHOR_SUNDAY).map((r) => r.text);
    expect(breakfast.join(" ")).toContain("Minapa Punugulu");
  });

  it("all 10 hostels share the exact same boys-hostel-menu object and PDF", () => {
    expect(hostels).toHaveLength(10);
    const first = getMenuForHostel(hostels[0]);
    expect(first).toBeTruthy();
    for (const h of hostels) {
      expect(h.officialPdf).toBe("/menus/boys-hostel-official-menu.pdf");
      expect(getMenuForHostel(h)).toBe(first);
    }
  });

  it("changing one hostel's menuId to a missing ID returns null only for that hostel", () => {
    const modified = hostels.map((h) => (h.id === "bh5" ? { ...h, menuId: "missing-menu" } : h));
    expect(getMenuForHostel("bh5", menus, modified)).toBeNull();
    expect(getMenuForHostel("bh1", menus, modified)).not.toBeNull();
    expect(getMenuForHostel("bh10", menus, modified)).not.toBeNull();
  });

  it("computes live meal preview line for dashboard cards", () => {
    const preview = liveMealPreview(data, zonedNow(new Date("2026-12-13T07:30:00Z")), ANCHOR, []);
    expect(preview?.isServing).toBe(true);
    expect(preview?.mealLabel).toBe("Lunch");
    expect(preview?.fullText).toContain("Serving now · Lunch:");
  });
});

describe("2-week cycle (anchor 2026-12-13)", () => {
  it.each([
    ["2026-12-13", "week1", "sunday"],
    ["2026-12-20", "week2", "sunday"],
    ["2026-12-27", "week1", "sunday"],
    ["2026-12-12", "week2", "saturday"],
    ["2026-11-29", "week1", "sunday"], // 14 days before the anchor
    ["2026-12-14", "week1", "monday"],
    ["2026-12-26", "week2", "saturday"],
  ])("%s → %s %s", (date, week, day) => {
    const c = cycleInfo(date, ANCHOR);
    expect(c.week).toBe(week);
    expect(c.day).toBe(day);
  });
});

describe("rendering rows", () => {
  // 2026-12-14 = week1 monday
  it("week1 monday breakfast has the sheet's items, exactly as in the JSON", () => {
    const t = texts("2026-12-14", "breakfast");
    expect(t).toContain("Aloo Prantha");
    expect(t).toContain("Pickle");
    expect(t).toContain("Idli with Sambhar");
    const json = data.menu.week1.monday.breakfast.map((e) => e.item).filter(Boolean);
    expect(t).toEqual(json); // nothing renamed, re-spelled or dropped (except nulls)
  });

  it("does not render null items (Hot Beverage 3 = 'No' on week1 monday)", () => {
    const hb3 = data.menu.week1.monday.breakfast.find((e) => e.slot === "Hot Beverage 3");
    expect(hb3?.item).toBeNull();
    expect(resolveEntries(data, "2026-12-14", "breakfast", ANCHOR).some((r) => r.slot === "Hot Beverage 3")).toBe(false);
  });

  it("groups breakfast accompaniments under the item before them", () => {
    const v = buildMealView(data, "2026-12-14", "breakfast", ANCHOR);
    expect(v.kind).toBe("list");
    if (v.kind !== "list") return;
    expect(v.rows.find((r) => r.text === "Aloo Prantha")?.accompaniment).toBe("Pickle");
    expect(v.rows.find((r) => r.text === "Idli with Sambhar")?.accompaniment).toBe("Coconut Chutney");
    expect(v.rows.some((r) => r.slot === "Accompaniment")).toBe(false);
  });

  it("orders lunch sections South, North, Bread & Salad and dinner dessert is separate", () => {
    const lunch = buildMealView(data, "2026-12-14", "lunch", ANCHOR);
    expect(lunch.kind === "sections" && lunch.sections.map((s) => s.title)).toEqual(["South Indian", "North Indian", "Bread & Salad"]);
    const dinner = buildMealView(data, "2026-12-14", "dinner", ANCHOR);
    expect(dinner.kind === "sections" && dinner.sections.map((s) => s.title)).toEqual(["South Indian", "North Indian", "Bread, Salad & Dessert"]);
    expect(dinner.kind === "sections" && dinner.dessert?.text).toBe("Semiya Kheer");
  });

  it("snacks: snack with its accompaniment, then beverages", () => {
    const v = buildMealView(data, "2026-12-15", "snacks", ANCHOR); // week1 tuesday
    expect(v.kind).toBe("snacks");
    if (v.kind !== "snacks") return;
    expect(v.snack?.text).toBe("Vada Pav");
    expect(v.snack?.accompaniment).toBe("Tomato Ketchup");
    expect(v.beverages.map((b) => b.text)).toEqual(["Tea", "Coffee"]);
  });
});

describe("seasonal vegetables", () => {
  // week1 monday dates in Dec / Sep / Apr / Jun
  const w1mon = { dec: "2026-12-14", sep: "2026-09-21", apr: "2027-04-05", jun: "2027-06-14" };
  it("dates used are week1 mondays", () => {
    for (const d of Object.values(w1mon)) expect(cycleInfo(d, ANCHOR)).toMatchObject({ week: "week1", day: "monday" });
  });
  it.each([
    [w1mon.dec, "Jimikand Matar"],
    [w1mon.sep, "Bhindi Masala"],
    [w1mon.apr, "Aloo Beans"],
  ])("week1 monday lunch North Main Veg 2 on %s → %s", (date, veg) => {
    const r = row(date, "lunch", "Main Veg 2", "North Indian");
    expect(r?.text).toBe(veg);
    expect(r?.tag?.kind).toBe("seasonal");
  });
  it("June / July is not covered → 'Seasonal Vegetable' + 'Varies — check at mess'", () => {
    const r = row(w1mon.jun, "lunch", "Main Veg 2", "North Indian");
    expect(r?.text).toBe("Seasonal Vegetable");
    expect(r?.tag).toEqual({ kind: "varies", label: "Varies — check at mess" });
  });
  it("week2 friday dinner (north) in January → Palak Corn / Chana", () => {
    const date = "2027-01-08";
    expect(cycleInfo(date, ANCHOR)).toMatchObject({ week: "week2", day: "friday" });
    expect(row(date, "dinner", "Main Veg 2", "North Indian")?.text).toBe("Palak Corn / Chana");
  });
  it("every 'Seasonal Vegetable*' on the sheet has a lookup for all three periods", () => {
    for (const week of ["week1", "week2"] as const)
      for (const [day, meals] of Object.entries(data.menu[week]))
        for (const [meal, entries] of Object.entries(meals))
          for (const e of entries.filter((x) => x.seasonal)) {
            const v = data.seasonalVegetables[e.cuisine!]?.[meal as "lunch"]?.[`${week}-${day}`];
            expect(v, `${week}-${day} ${meal}`).toBeDefined();
            expect(Object.keys(v!).sort()).toEqual(["augOct", "marMay", "novFeb"]);
          }
  });
});

describe("snack drink rule", () => {
  it("week1 monday Beverage 2 in December → Coffee (with note)", () => {
    const r = row("2026-12-14", "snacks", "Beverage 2");
    expect(r?.text).toBe("Coffee");
    expect(r?.tag?.label).toBe("Coffee served Oct–Mar");
  });
  it("week1 monday Beverage 2 in May → Lemon Water", () => {
    const date = "2027-05-31";
    expect(cycleInfo(date, ANCHOR)).toMatchObject({ week: "week1", day: "monday" });
    const r = row(date, "snacks", "Beverage 2");
    expect(r?.text).toBe("Lemon Water");
    expect(r?.tag).toBeUndefined();
  });
});

describe("timings", () => {
  it("Sunday breakfast → 08:00 AM – 10:00 AM", () => {
    expect(formatTiming(timingsFor(data, "2026-12-13", []).timings.breakfast)).toBe("08:00 AM – 10:00 AM");
  });
  it("Monday breakfast → 07:30 AM – 09:30 AM", () => {
    expect(formatTiming(timingsFor(data, "2026-12-14", []).timings.breakfast)).toBe("07:30 AM – 09:30 AM");
  });
  it("a configured holiday uses Sunday / holiday timings", () => {
    expect(timingsFor(data, "2026-12-14", ["2026-12-14"]).set).toBe("sundaysHolidays");
  });
});

describe("live state (Asia/Kolkata)", () => {
  const at = (iso: string) => zonedNow(new Date(iso));
  it("reads 'now' in Kolkata, not UTC", () => {
    expect(at("2026-12-13T20:00:00Z")).toEqual({ key: "2026-12-14", minutes: 90 }); // 01:30 IST next day
  });
  it("serving now during Monday lunch", () => {
    expect(liveState(data, at("2026-12-14T07:00:00Z"), [])).toMatchObject({ date: "2026-12-14", meal: "lunch", status: "serving" }); // 12:30 IST
  });
  it("between meals → next meal with its start time", () => {
    expect(liveState(data, at("2026-12-14T10:30:00Z"), [])).toEqual({ date: "2026-12-14", meal: "snacks", status: "next", startsAt: "05:00 PM" }); // 16:00 IST
  });
  it("after dinner → tomorrow's breakfast (Sunday timing when tomorrow is Sunday)", () => {
    expect(liveState(data, at("2026-12-19T16:30:00Z"), [])).toEqual({ date: "2026-12-20", meal: "breakfast", status: "next", startsAt: "08:00 AM" }); // Sat 22:00 IST
  });
});

describe("extra content", () => {
  it("has the 4 notes", () => expect(data.notes).toHaveLength(4));
  it("has the 5 mess services", () => expect(data.messServices2026_27?.services).toHaveLength(5));
});
