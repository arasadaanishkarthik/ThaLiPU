import boysHostelMenu from "../menus/boys-hostel-menu.json";

/**
 * Shared menus map. Each JSON is imported once and shared by all hostels
 * referencing its `menuId`. To assign a different menu to one hostel,
 * add a new JSON under `src/data/menus/`, register it here, and update
 * that hostel's `menuId` and `officialPdf`.
 */
export const menus = {
  "boys-hostel-menu": boysHostelMenu,
};

/**
 * Single source of truth for all campus hostels.
 */
export const hostels = [
  { id: "bh1", name: "Boys Hostel 1", menuId: "boys-hostel-menu", officialPdf: "/menus/boys-hostel-official-menu.pdf", image: "bh1" },
  { id: "bh2", name: "Boys Hostel 2", menuId: "boys-hostel-menu", officialPdf: "/menus/boys-hostel-official-menu.pdf", image: "bh2" },
  { id: "bh3", name: "Boys Hostel 3", menuId: "boys-hostel-menu", officialPdf: "/menus/boys-hostel-official-menu.pdf", image: "bh3" },
  { id: "bh4", name: "Boys Hostel 4", menuId: "boys-hostel-menu", officialPdf: "/menus/boys-hostel-official-menu.pdf", image: "bh4" },
  { id: "bh5", name: "Boys Hostel 5", menuId: "boys-hostel-menu", officialPdf: "/menus/boys-hostel-official-menu.pdf", image: "bh5" },
  { id: "bh6", name: "Boys Hostel 6", menuId: "boys-hostel-menu", officialPdf: "/menus/boys-hostel-official-menu.pdf", image: "bh6" },
  { id: "bh7", name: "Boys Hostel 7", menuId: "boys-hostel-menu", officialPdf: "/menus/boys-hostel-official-menu.pdf", image: "bh7" },
  { id: "bh8", name: "Boys Hostel 8", menuId: "boys-hostel-menu", officialPdf: "/menus/boys-hostel-official-menu.pdf", image: "bh8" },
  { id: "bh9", name: "Boys Hostel 9", menuId: "boys-hostel-menu", officialPdf: "/menus/boys-hostel-official-menu.pdf", image: "bh9" },
  { id: "bh10", name: "Boys Hostel 10", menuId: "boys-hostel-menu", officialPdf: "/menus/boys-hostel-official-menu.pdf", image: "bh10" },
];

export function validateMenuData(id, data) {
  if (!data) return null;
  const problems = [];
  if (!data?.menu?.week1 || !data?.menu?.week2) problems.push("menu.week1 / menu.week2");
  if (!data?.timings?.workingDays || !data?.timings?.sundaysHolidays) problems.push("timings");
  if (problems.length) {
    throw new Error(`Menu data for "${id}" is missing: ${problems.join(", ")}`);
  }
  return data;
}

/**
 * Resolves the shared menu data for a hostel entry (or hostel id).
 * Returns `null` when `menuId` is missing or not found in `menuMap`.
 */
export function getMenuForHostel(hostelOrId, menuMap = menus, hostelList = hostels) {
  const hostel =
    typeof hostelOrId === "string"
      ? hostelList.find((h) => h.id === hostelOrId)
      : hostelOrId;
  if (!hostel?.menuId) return null;
  if (!Object.prototype.hasOwnProperty.call(menuMap, hostel.menuId)) return null;
  return validateMenuData(hostel.menuId, menuMap[hostel.menuId]);
}

export function hasMenuData(id) {
  return getMenuForHostel(id) !== null;
}
