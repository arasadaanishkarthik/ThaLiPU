"use client";

import { Clock } from "lucide-react";
import PulseDot from "./PulseDot";
import MealIllustration from "./MealIllustration";
import { HOLIDAYS } from "@/config/menuConfig";
import { detailedLiveStatus } from "@/lib/menuEngine";
import { computeLiveMealStatus, formatCountdown } from "@/lib/messMenu";
import type { ZonedClock } from "@/lib/date";
import type { HostelMenuData, MealKey } from "@/lib/types";

type Props = {
  clock: ZonedClock | null;
  menuData?: HostelMenuData | null;
  mealTimings: Record<MealKey, string>;
};

export default function NextMeal({ clock, menuData, mealTimings }: Props) {
  if (!clock) {
    return (
      <div className="flex items-center gap-3 pt-3 text-sm text-ink-faint">
        <Clock className="h-4 w-4" aria-hidden />
        <span className="font-mono text-[0.68rem] uppercase tracking-label">Checking mess hours…</span>
      </div>
    );
  }

  const status = menuData
    ? detailedLiveStatus(menuData, clock, HOLIDAYS)
    : (() => {
        const s = computeLiveMealStatus(clock.totalSeconds, mealTimings);
        return {
          currentMeal: s.currentMeal
            ? {
                meal: s.currentMeal.meal,
                label: s.currentMeal.label,
                timing: s.currentMeal.display,
                startLabel: s.currentMeal.startLabel,
                endLabel: s.currentMeal.endLabel,
              }
            : null,
          nextMeal: {
            meal: s.nextMeal.meal,
            label: s.nextMeal.label,
            timing: s.nextMeal.display,
            startLabel: s.nextMeal.startLabel,
            date: clock.key,
            isTomorrow: s.isTomorrow,
          },
          secondsUntilNext: s.secondsUntilNext,
        };
      })();

  const countdown = formatCountdown(status.secondsUntilNext);
  const activeMeal = status.currentMeal ?? status.nextMeal;

  return (
    <div className="border-t border-divider pt-3.5" aria-live="polite">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {status.currentMeal ? (
              <>
                <PulseDot />
                <span className="label !text-olive">Serving Now</span>
              </>
            ) : (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-saffron" aria-hidden />
                <span className="label !text-ink-faint">Between Meals &middot; Up Next</span>
              </>
            )}
          </div>

          {status.currentMeal ? (
            <div className="mt-1.5">
              <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 font-serif text-xl leading-tight text-ink">
                <span>{status.currentMeal.label}</span>
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-faint">
                  {status.currentMeal.timing}
                </span>
              </p>
              <p className="mt-1.5 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-faint tabular-nums">
                Next: <span className="text-ink">{status.nextMeal.label}</span>{" "}
                {status.nextMeal.isTomorrow ? "tomorrow " : ""}in{" "}
                <span className="font-medium text-terracotta">{countdown.text}</span>
              </p>
            </div>
          ) : (
            <div className="mt-1.5">
              <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 font-serif text-xl leading-tight text-ink">
                <span>{status.nextMeal.label}</span>
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-faint">
                  {status.nextMeal.isTomorrow
                    ? `Tomorrow · ${status.nextMeal.startLabel}`
                    : `Starts ${status.nextMeal.startLabel}`}
                </span>
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-faint tabular-nums">
                <Clock className="h-3 w-3 text-terracotta" aria-hidden />
                Begins in <span className="font-medium text-terracotta">{countdown.text}</span>
              </p>
            </div>
          )}
        </div>

        <MealIllustration meal={activeMeal.meal} className="h-10 w-10 shrink-0 text-ink-soft" strokeWidth={1.35} />
      </div>
    </div>
  );
}
