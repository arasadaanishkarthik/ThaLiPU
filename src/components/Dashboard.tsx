"use client";

import { useEffect, useMemo } from "react";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import SavedHostel from "./SavedHostel";
import HostelGrid, { type CardHint } from "./HostelGrid";
import Footer from "./Footer";
import { HOSTELS } from "@/config/hostels";
import { HOLIDAYS, WEEK1_ANCHOR_SUNDAY } from "@/config/menuConfig";
import { zonedClock } from "@/lib/date";
import { liveMealPreview } from "@/lib/menuEngine";
import { DEFAULT_MEAL_TIMINGS } from "@/lib/messMenu";
import type { HostelDataState } from "@/lib/useHostelData";
import { useNow } from "@/lib/useNow";

type Props = {
  hostelData: (id: string) => HostelDataState;
  defaultHostel: string | null;
  activeHostelId: string | null;
  onOpen: (id: string, el: HTMLElement) => void;
  onSetDefaultHostel: (id: string) => void;
  onClearDefaultHostel: () => void;
  playIntro: boolean;
  onIntroDone: () => void;
};

export default function Dashboard({
  hostelData,
  defaultHostel,
  activeHostelId,
  onOpen,
  onSetDefaultHostel,
  onClearDefaultHostel,
  playIntro,
  onIntroDone,
}: Props) {
  // The dashboard is hidden behind an open hostel, so stop its clock until it is back.
  const now = useNow(1000, activeHostelId === null);
  const clock = useMemo(() => (now ? zonedClock(now) : null), [now]);
  const zoned = useMemo(() => (clock ? { key: clock.key, minutes: clock.totalMinutes } : null), [clock]);

  useEffect(() => {
    if (!playIntro) return;
    const t = setTimeout(onIntroDone, 1400);
    return () => clearTimeout(t);
  }, [playIntro, onIntroDone]);

  const hintFor = (id: string): CardHint => {
    const s = hostelData(id);
    if (s.status === "none") {
      return { eyebrow: "Coming soon", text: "Menu for this hostel will be published soon.", muted: true, hasMenu: false };
    }
    if (s.status === "error") {
      return { eyebrow: "Unavailable", text: "Menu unavailable right now", muted: true, hasMenu: false };
    }
    if (!zoned) {
      return { eyebrow: "Today", text: "Loading menu\u2026", muted: true, hasMenu: true };
    }
    try {
      const preview = liveMealPreview(s.data, zoned, WEEK1_ANCHOR_SUNDAY, HOLIDAYS);
      if (preview) {
        return {
          eyebrow: `${preview.prefix} · ${preview.mealLabel}`,
          text: preview.dishes,
          isServing: preview.isServing,
          hasMenu: true,
        };
      }
      return { eyebrow: "Today", text: "No items listed for this meal", muted: true, hasMenu: true };
    } catch {
      return { eyebrow: "Unavailable", text: "Menu unavailable right now", muted: true, hasMenu: false };
    }
  };

  const featuredHostel = HOSTELS.find((h) => hostelData(h.id).status === "ready");
  const featuredState = featuredHostel ? hostelData(featuredHostel.id) : null;
  const featuredData = featuredState?.status === "ready" ? featuredState.data : null;

  const yours = defaultHostel ? HOSTELS.find((h) => h.id === defaultHostel) ?? null : null;
  const yoursIndex = yours ? HOSTELS.indexOf(yours) : -1;
  const yoursHint = yours ? hintFor(yours.id) : null;

  return (
    <main className="page-shell min-h-dvh pb-[max(3.5rem,env(safe-area-inset-bottom))]">
      <Navbar playIntro={playIntro} />

      <HeroSection
        clock={clock}
        menuData={featuredData}
        mealTimings={DEFAULT_MEAL_TIMINGS}
        playIntro={playIntro}
      />

      <SavedHostel
        hostels={HOSTELS}
        hostel={yours}
        index={yoursIndex}
        preview={yoursHint?.text ?? ""}
        previewLabel={yoursHint?.eyebrow ?? ""}
        playIntro={playIntro}
        onOpen={onOpen}
        onSelectDefault={onSetDefaultHostel}
        onClearDefault={onClearDefaultHostel}
      />

      <HostelGrid
        hostels={HOSTELS}
        hintFor={hintFor}
        defaultHostel={defaultHostel}
        playIntro={playIntro}
        onOpen={onOpen}
      />

      <Footer />
    </main>
  );
}
