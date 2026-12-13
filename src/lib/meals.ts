import type { MealKey } from "./types";

export const MEALS: { key: MealKey; label: string; numeral: string }[] = [
  { key: "breakfast", label: "Breakfast", numeral: "I" },
  { key: "lunch", label: "Lunch", numeral: "II" },
  { key: "snacks", label: "Snacks", numeral: "III" },
  { key: "dinner", label: "Dinner", numeral: "IV" },
];
