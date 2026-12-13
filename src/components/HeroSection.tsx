"use client";

import { motion } from "framer-motion";
import RevealText from "./RevealText";
import LiveClock from "./LiveClock";
import NextMeal from "./NextMeal";
import type { ZonedClock } from "@/lib/date";
import type { MealKey } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = {
  clock: ZonedClock | null;
  mealTimings: Record<MealKey, string>;
  playIntro: boolean;
};

export default function HeroSection({ clock, mealTimings, playIntro }: Props) {
  return (
    <section
      aria-labelledby="hero-headline"
      className="grid items-end gap-5 border-b border-divider py-5 sm:gap-8 sm:py-8 lg:grid-cols-12 lg:gap-12 lg:py-10"
    >
      <div className="min-w-0 lg:col-span-7 xl:col-span-8">
        <h1
          id="hero-headline"
          className="font-serif text-[clamp(2rem,8.4vw,5.25rem)] font-light leading-[1] tracking-[-0.02em] text-ink"
          style={{ fontVariationSettings: '"opsz" 144, "SOFT" 30' }}
        >
          <RevealText
            play={playIntro}
            delay={0.1}
            lines={[
              <>
                Good <em className="italic text-terracotta">food,</em> every day.
              </>,
              <>
                What&rsquo;s <em className="italic text-terracotta">cooking?</em>
              </>,
            ]}
          />
        </h1>

        <motion.p
          initial={playIntro ? { opacity: 0, y: 12 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: playIntro ? 0.42 : 0, ease: EASE }}
          className="mt-3 max-w-[38ch] text-[clamp(0.9rem,2.4vw,1.02rem)] leading-relaxed text-ink-soft sm:mt-4"
        >
          Explore today&rsquo;s menu across your campus hostels.
        </motion.p>
      </div>

      <motion.aside
        aria-label="Live mess status"
        initial={playIntro ? { opacity: 0, y: 14 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: playIntro ? 0.32 : 0, ease: EASE }}
        className="card-paper min-w-0 rounded-[4px] border border-divider p-3.5 sm:p-5 lg:col-span-5 xl:col-span-4"
      >
        <div className="space-y-3">
          <LiveClock clock={clock} />
          <NextMeal clock={clock} mealTimings={mealTimings} />
        </div>
      </motion.aside>
    </section>
  );
}
