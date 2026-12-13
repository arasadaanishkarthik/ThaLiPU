"use client";

import { Clock } from "lucide-react";
import PulseDot from "./PulseDot";
import MealIllustration from "./MealIllustration";
import { computeLiveMealStatus, formatCountdown } from "@/lib/messMenu";
import type { ZonedClock } from "@/lib/date";
import type { MealKey } from "@/lib/types";

type Props = {
  clock: ZonedClock | null;
  mealTimings: Record<MealKey, string>;
};

export default function NextMeal({ clock, mealTimings }: Props) {
  if (!clock) {
    return (
      <div className="flex items-center gap-3 pt-3 text-sm text-ink-faint">
        <Clock className="h-4 w-4" aria-hidden />
        <span className="font-mono text-[0.68rem] uppercase tracking-label">Checking mess hours…</span>
      </div>
    );
  }

  const status = computeLiveMealStatus(clock.totalSeconds, mealTimings);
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
                <span className="label !text-ink-faint">Between Meals · Up Next</span>
              </>
            )}
          </div>

          {status.currentMeal ? (
            <div className="mt-1.5">
              <p className="font-serif text-xl leading-tight text-ink">
                {status.currentMeal.label}{" "}
                <span className="font-mono text-[0.65rem] uppercase tracking-label text-ink-faint">
                  {status.currentMeal.display}
                </span>
              </p>
              <p className="mt-1.5 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-ink-faint tabular-nums">
                Next: <span className="text-ink">{status.nextMeal.label}</span>{" "}
                {status.isTomorrow ? "tomorrow " : ""}in{" "}
                <span className="font-medium text-terracotta">{countdown.text}</span>
              </p>
            </div>
          ) : (
            <div className="mt-1.5">
              <p className="font-serif text-xl leading-tight text-ink">
                {status.nextMeal.label}{" "}
                <span className="font-mono text-[0.65rem] uppercase tracking-label text-ink-faint">
                  {status.isTomorrow ? `Tomorrow · ${status.nextMeal.startLabel}` : `Starts ${status.nextMeal.startLabel}`}
                </span>
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink-faint tabular-nums">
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
