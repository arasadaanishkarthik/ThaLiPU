"use client";

import { motion } from "framer-motion";
import { ArrowRight, Bookmark } from "lucide-react";
import type { HostelConfig } from "@/config/hostels";

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = {
  hostel: HostelConfig;
  index: number;
  preview: string;
  previewLabel: string;
  playIntro: boolean;
  onOpen: (id: string, el: HTMLElement) => void;
};

export default function SavedHostel({ hostel, index, preview, previewLabel, playIntro, onOpen }: Props) {
  const num = String(index + 1).padStart(2, "0");

  return (
    <motion.section
      initial={playIntro ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, delay: playIntro ? 0.46 : 0, ease: EASE }}
      aria-label="Your Hostel shortcut"
      className="mt-5 sm:mt-7"
    >
      <button
        type="button"
        onClick={(e) => onOpen(hostel.id, e.currentTarget)}
        className="card-paper group relative flex min-h-[52px] w-full flex-col gap-2 overflow-hidden rounded-[4px] border border-divider px-4 py-3 text-left transition-colors duration-300 hover:border-terracotta/50 hover:bg-paper-deep/50 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-4"
      >
        <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-terracotta" />

        <div className="flex items-center justify-between gap-2 sm:shrink-0">
          <span className="flex items-center gap-2">
            <Bookmark className="h-3.5 w-3.5 shrink-0 text-terracotta" aria-hidden />
            <span className="label !text-terracotta">Your Hostel</span>
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[0.62rem] uppercase tracking-label text-ink sm:hidden">
            View Menu
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </span>
        </div>

        <span className="hidden h-7 w-px bg-divider sm:block" aria-hidden />

        <div className="flex min-w-0 flex-1 items-baseline gap-3 sm:items-center sm:gap-5">
          <span
            className="shrink-0 font-serif text-2xl font-light leading-none text-ink sm:text-3xl"
            style={{ fontVariationSettings: '"opsz" 144, "SOFT" 40' }}
          >
            {num}
          </span>

          <div className="min-w-0 flex-1">
            <span className="block truncate font-serif text-lg leading-tight text-ink sm:text-xl">
              {hostel.name}
            </span>
            <span className="mt-0.5 block truncate text-xs text-ink-faint sm:text-sm">
              <span className="font-mono text-[0.6rem] uppercase tracking-label text-ink-soft">{previewLabel}</span>
              {" · "}
              {preview}
            </span>
          </div>
        </div>

        <span className="hidden shrink-0 items-center gap-1.5 font-mono text-[0.66rem] uppercase tracking-label text-ink transition-colors group-hover:text-terracotta sm:inline-flex">
          <span>View Menu</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-calm group-hover:translate-x-1" aria-hidden />
        </span>
      </button>
    </motion.section>
  );
}
