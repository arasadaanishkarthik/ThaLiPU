"use client";

import { motion } from "framer-motion";
import Logo from "./Logo";
import LiveClock from "./LiveClock";
import { SITE } from "@/config/hostels";
import { fmt, type ZonedClock } from "@/lib/date";

type Props = {
  clock: ZonedClock | null;
  playIntro: boolean;
};

export default function Navbar({ clock, playIntro }: Props) {
  return (
    <motion.header
      initial={playIntro ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="border-b border-divider"
    >
      <div className="flex items-center justify-between gap-2 py-2.5 sm:gap-4 sm:py-3.5">
        <div className="shrink-0">
          <Logo size="md" animate={playIntro} />
        </div>

        <p className="hidden text-center font-mono text-[0.72rem] uppercase tracking-[0.14em] text-ink-faint md:block">
          {SITE.tagline}
        </p>

        <div className="flex min-w-0 shrink-0 flex-col items-end gap-0.5 sm:flex-row sm:items-center sm:gap-3.5">
          <span className="whitespace-nowrap font-mono text-[0.65rem] uppercase tracking-[0.12em] text-ink-faint sm:hidden">
            {clock ? `${fmt.weekdayShort(clock.key)}, ${fmt.dayNum(clock.key)} ${fmt.monthShort(clock.key)}` : "\u00a0"}
          </span>
          <span className="hidden whitespace-nowrap font-mono text-[0.72rem] uppercase tracking-[0.14em] text-ink-faint sm:inline-block">
            {clock ? fmt.long(clock.key) : "\u00a0"}
          </span>

          <span className="hidden h-3.5 w-px bg-divider sm:block" aria-hidden />

          <LiveClock clock={clock} compact />
        </div>
      </div>
    </motion.header>
  );
}
