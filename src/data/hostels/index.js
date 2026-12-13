/**
 * Maps hostel ids (see src/config/hostels.ts) to their menu data files.
 * A hostel that is not listed here shows a "Menu coming soon" state.
 * Never add sample or placeholder data here.
 *
 * To add a hostel: drop its JSON next to bh1.json and add one line below.
 */
const LOADERS = {
  bh1: () => import("./bh1.json"),
};

export function hasMenuData(id) {
  return Object.prototype.hasOwnProperty.call(LOADERS, id);
}

export const HOSTELS_WITH_DATA = Object.keys(LOADERS);

/** Loads and sanity-checks a hostel's menu. Throws a readable Error on failure. */
export async function loadHostelData(id) {
  const loader = LOADERS[id];
  if (!loader) return null;
  const mod = await loader();
  const data = mod.default ?? mod;
  const problems = [];
  if (!data?.menu?.week1 || !data?.menu?.week2) problems.push("menu.week1 / menu.week2");
  if (!data?.timings?.workingDays || !data?.timings?.sundaysHolidays) problems.push("timings");
  if (problems.length) throw new Error(`Menu file for "${id}" is missing: ${problems.join(", ")}`);
  return data;
}
