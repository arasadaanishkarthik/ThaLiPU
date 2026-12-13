"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { MealKey } from "@/lib/types";

type Props = {
  meal: MealKey | "empty";
  className?: string;
  /** Animate the line being "drawn" in. */
  draw?: boolean;
  strokeWidth?: number;
};

/** Single-ink, hand-drawn style line illustrations. */
export default function MealIllustration({ meal, className, draw = false, strokeWidth = 1.5 }: Props) {
  const reduce = useReducedMotion();
  const animated = draw && !reduce;
  const p = (i: number) =>
    animated
      ? {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: {
            pathLength: { duration: 1.1, delay: 0.08 * i, ease: [0.65, 0, 0.35, 1] as const },
            opacity: { duration: 0.15, delay: 0.08 * i },
          },
        }
      : {};

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {meal === "breakfast" && (
        <>
          {/* cup of chai */}
          <motion.path {...p(0)} d="M15.5 27.8c5.6 1.6 27.5 1.8 33.2-.2" />
          <motion.path {...p(1)} d="M15.6 28c.4 6.6 1.7 14.2 5.6 18.4 3.6 3.6 17.9 3.9 21.6.2 4.1-4 5.6-11.4 5.9-18.8" />
          <motion.path {...p(2)} d="M48.4 32.4c5.9-1.3 8.6 3.1 6.2 6.6-1.4 2-4.3 2.8-7.6 2.6" />
          <motion.path {...p(3)} d="M9.8 51.6c6.8 2.9 37.5 3.2 44.6-.3" />
          <motion.path {...p(4)} d="M25.8 22.6c-2.9-3.3 2.4-5.4-.2-9.6" />
          <motion.path {...p(5)} d="M32.6 21.8c-2.6-3.7 2.9-5.9.1-11" />
          <motion.path {...p(6)} d="M39.2 22.6c-2.2-3 2.2-4.6.1-8.2" />
          <motion.path {...p(7)} d="M19.5 31.2c6.6 1.1 19.2 1.2 25.2 0" opacity={0.5} />
        </>
      )}

      {meal === "lunch" && (
        <>
          {/* thali */}
          <motion.path {...p(0)} d="M32 7.6c13.7-.2 24.6 10.6 24.4 24.5.2 13.4-11 24.6-24.6 24.3C18.2 56.6 7.4 45.6 7.6 31.8 7.5 18.4 18.6 7.7 32 7.6Z" />
          <motion.path {...p(1)} d="M32 11.8c11.4 0 20.3 9 20.2 20.3 0 11-9 20.2-20.3 20.1-11.1.1-20.2-9-20.1-20.2 0-11.2 9-20.3 20.2-20.2Z" opacity={0.55} />
          <motion.path {...p(2)} d="M23.4 17.6c3.6-.1 6.3 2.7 6.2 6.2 0 3.5-2.8 6.2-6.3 6.1-3.4 0-6.2-2.7-6.1-6.2.1-3.4 2.8-6.1 6.2-6.1Z" />
          <motion.path {...p(3)} d="M39.6 16.4c3.1 0 5.4 2.4 5.3 5.4 0 2.9-2.4 5.3-5.4 5.2-3 0-5.3-2.4-5.3-5.3 0-3 2.4-5.3 5.4-5.3Z" />
          <motion.path {...p(4)} d="M41.6 31.4c3.3 0 5.9 2.6 5.8 5.9 0 3.2-2.6 5.8-5.9 5.8-3.2 0-5.8-2.6-5.8-5.9 0-3.2 2.6-5.8 5.9-5.8Z" />
          <motion.path {...p(5)} d="M17.4 38.2c2.8-4.4 9.4-5 12.6-.4" />
          <motion.path {...p(6)} d="M17.2 38.3c1.6 4.3 10.9 5.2 13-.6" />
          <motion.path {...p(7)} d="M24.6 46.6c1.2-2.8 6.6-3.6 8.6-.3" />
          <motion.path {...p(8)} d="M21 21.8c1.2.8 2.6 1 4.4.6M37.6 20.6c1-.6 2.4-.6 3.6.2" opacity={0.6} />
        </>
      )}

      {meal === "snacks" && (
        <>
          {/* samosa with chutney */}
          <motion.path {...p(0)} d="M30.4 10.6c4.4 7.8 11.3 21 15.6 30.6.6 1.6-.2 2.6-1.8 2.8-8.6.8-19.6.9-28 .2-1.8-.2-2.5-1.3-1.8-2.9 4-9.2 9.7-21.4 13.8-30.6.5-1 1.6-1 2.2-.1Z" />
          <motion.path {...p(1)} d="M30 11.4c-1.2 10-3.4 22.4-6 32.4" opacity={0.7} />
          <motion.path {...p(2)} d="M30.6 12.2c3.2 9 6.4 20.6 7.6 31.4" opacity={0.45} />
          <motion.path {...p(3)} d="M18 41.4l1.2-1.8M22.4 42.2l.8-1.9M27.2 42.6l.4-2M32.4 42.6l-.1-2M37.2 42.4l-.5-2M41.6 41.8l-.9-1.8" opacity={0.7} />
          <motion.path {...p(4)} d="M40.6 50.4c2-1.8 12.2-2 14.6.2" />
          <motion.path {...p(5)} d="M40.6 50.4c.6 4.6 13.8 4.8 14.6.2" />
          <motion.path {...p(6)} d="M8 53.6c8.4 1.4 21.8 1.4 29.4.4" />
          <motion.path {...p(7)} d="M44.6 50.6c1.6.6 4 .7 5.8.2" opacity={0.5} />
        </>
      )}

      {meal === "dinner" && (
        <>
          {/* crescent moon over a quiet horizon */}
          <motion.path {...p(0)} d="M38.6 9.8C27.6 11 19.8 20.2 20.2 31.4c.4 11.6 10.2 20.8 22 20.4 3-.1 5.8-.8 8.2-2.1-10.6-.6-18.8-9.4-18.6-20.2.2-8.4 5.4-15.6 12.8-18.6-1.9-.8-4-1.2-6-1.1Z" />
          <motion.path {...p(1)} d="M30.8 22.6c.7 1.4 1.8 1.8 3 1.2M27 33.4c1 .8 2.2.6 2.8-.4" opacity={0.5} />
          <motion.circle {...p(2)} cx="48.5" cy="18.5" r="0.9" />
          <motion.circle {...p(3)} cx="54" cy="29" r="0.7" />
          <motion.circle {...p(4)} cx="13" cy="15" r="0.8" />
          <motion.path {...p(5)} d="M6.8 57.2c9.8-1.6 40.4-1.8 50.4.2" />
          <motion.path {...p(6)} d="M14.2 60.6c6.4-.8 28.2-.9 35.6 0" opacity={0.45} />
        </>
      )}

      {meal === "empty" && (
        <>
          {/* empty plate, fork & spoon */}
          <motion.path {...p(0)} d="M32 12.2c11.2-.1 20 8.8 19.9 20 0 11-9 20-20.1 19.8-11-.1-19.8-9-19.7-20 .1-11 9-19.9 19.9-19.8Z" />
          <motion.path {...p(1)} d="M32 18.4c7.7 0 13.7 6.1 13.6 13.7 0 7.5-6.1 13.6-13.7 13.5-7.5 0-13.5-6.1-13.4-13.6 0-7.5 6.1-13.6 13.5-13.6Z" opacity={0.5} />
          <motion.path {...p(2)} d="M5.6 14.2v9.4c0 1.6 1.2 2.6 2.4 2.6s2.4-1 2.4-2.6v-9.4M8 26.2l-.2 25.4M8 14.4v8.2" />
          <motion.path {...p(3)} d="M56.2 14.2c-2.4 0-3.8 3-3.8 6.4 0 3.2 1.6 5.4 3.8 5.4s3.8-2.2 3.8-5.4c0-3.4-1.4-6.4-3.8-6.4ZM56.2 26l.2 25.6" />
        </>
      )}
    </svg>
  );
}
