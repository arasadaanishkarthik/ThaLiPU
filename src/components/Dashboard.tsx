"use client";

import { useEffect, useMemo } from "react";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import SavedHostel from "./SavedHostel";
import HostelGrid from "./HostelGrid";
import Footer from "./Footer";
import { HOSTELS } from "@/config/hostels";
import { zonedClock } from "@/lib/date";
import {
  DEFAULT_MEAL_TIMINGS,
  computeLiveMealStatus,
  getHostelMealItems,
  getLunchPreview,
  hasHostelDateMenu,
  type MenuJson,
} from "@/lib/messMenu";
import type { MenuLoadState } from "@/lib/useMenuData";
import { useNow } from "@/lib/useNow";

type Props = {
  menuState: MenuLoadState;
  lastHostel: string | null;
  activeHostelId: string | null;
  onOpen: (id: string, el: HTMLElement) => void;
  playIntro: boolean;
  onIntroDone: () => void;
};

export default function Dashboard({
  menuState,
  lastHostel,
  activeHostelId,
  onOpen,
  playIntro,
  onIntroDone,
}: Props) {
  const now = useNow(1000);
  const clock = useMemo(() => (now ? zonedClock(now) : null), [now]);
  const today = clock?.key ?? null;
  const menuData: MenuJson | null = menuState.status === "ready" ? menuState.data : null;
  const mealTimings = menuData?.mealTimings ?? DEFAULT_MEAL_TIMINGS;

  useEffect(() => {
    if (!playIntro) return;
    const t = setTimeout(onIntroDone, 1400);
    return () => clearTimeout(t);
  }, [playIntro, onIntroDone]);

  const hintFor = (id: string): { text: string; muted?: boolean; hasMenu: boolean } => {
    if (menuState.status === "loading" || !today) {
      return { text: "Loading today\u2019s menu\u2026", muted: true, hasMenu: false };
    }
    if (menuState.status === "error") {
      return { text: "Menu unavailable right now", muted: true, hasMenu: false };
    }
    const lunch = getLunchPreview(menuData, id, today);
    if (lunch) {
      return { text: lunch, hasMenu: true };
    }
    const hasAny = hasHostelDateMenu(menuData, id, today);
    return {
      text: hasAny ? "No lunch listed today" : "Menu not yet published for this day.",
      muted: true,
      hasMenu: hasAny,
    };
  };

  const yours = lastHostel ? HOSTELS.find((h) => h.id === lastHostel) ?? null : null;
  const yoursIndex = yours ? HOSTELS.indexOf(yours) : -1;

  const yoursPreview = useMemo(() => {
    if (!yours || !today || !menuData || !clock) {
      return { label: "Today\u2019s Menu", text: "Loading preview\u2026" };
    }
    const live = computeLiveMealStatus(clock.totalSeconds, mealTimings);
    const activeMeal = live.currentMeal ?? live.nextMeal;
    const items = getHostelMealItems(menuData, yours.id, today, activeMeal.meal);
    if (items && items.length > 0) {
      return {
        label: live.currentMeal ? `${activeMeal.label} Now` : `Next · ${activeMeal.label}`,
        text: items.slice(0, 3).join(", "),
      };
    }
    const lunch = getLunchPreview(menuData, yours.id, today);
    return {
      label: "Today\u2019s Lunch",
      text: lunch ?? "Menu not yet published for this day.",
    };
  }, [yours, today, menuData, clock, mealTimings]);

  return (
    <main className="page-shell min-h-dvh pb-[max(3.5rem,env(safe-area-inset-bottom))]">
      <Navbar clock={clock} playIntro={playIntro} />

      <HeroSection clock={clock} mealTimings={mealTimings} playIntro={playIntro} />

      {yours && (
        <SavedHostel
          hostel={yours}
          index={yoursIndex}
          preview={yoursPreview.text}
          previewLabel={yoursPreview.label}
          playIntro={playIntro}
          onOpen={onOpen}
        />
      )}

      <HostelGrid
        hostels={HOSTELS}
        hintFor={hintFor}
        lastHostel={lastHostel}
        activeHostelId={activeHostelId}
        playIntro={playIntro}
        onOpen={onOpen}
      />

      <Footer />
    </main>
  );
}
