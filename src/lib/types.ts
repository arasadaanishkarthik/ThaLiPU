export type MealKey = "breakfast" | "lunch" | "snacks" | "dinner";
export type WeekKey = "week1" | "week2";
export type DayKey = "sunday" | "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday";
export type PeriodKey = "augOct" | "novFeb" | "marMay";

export type MenuEntry = {
  slot: string;
  section?: string;
  item: string | null;
  seasonal?: boolean;
  cuisine?: "north" | "south";
  seasonalNote?: string;
};

export type Timing = { start: string; end: string; sheetLabel?: string };
export type TimingSet = Record<MealKey, Timing>;

export type MessService = { id: string; name: string; description: string; optIn?: boolean; badge?: string };

export type HostelMenuData = {
  hostel?: { id: string; name: string; shortName?: string };
  title?: string;
  timings: { workingDays: TimingSet; sundaysHolidays: TimingSet };
  menu: Record<WeekKey, Record<DayKey, Record<MealKey, MenuEntry[]>>>;
  seasonPeriods: Record<PeriodKey, number[]>;
  seasonalVegetables: Partial<Record<"north" | "south", Partial<Record<MealKey, Record<string, Partial<Record<PeriodKey, string>>>>>>>;
  snackDrinkRule?: { drinks?: string[]; drinkMonths: number[]; coffeeMonths: number[]; replacement?: string };
  notes?: string[];
  messServices2026_27?: {
    title?: string;
    tagline?: string;
    services: MessService[];
    optInPath?: { title?: string; appliesTo: string[]; steps: string[]; note?: string };
    cafeNote?: string;
    footer?: string;
  };
};
