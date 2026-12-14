"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

type LogoSize = "sm" | "md" | "lg";

type Props = {
  size?: LogoSize;
  showTagline?: boolean;
  animate?: boolean;
  onClick?: () => void;
};

const SIZE_CLASSES: Record<LogoSize, { text: string; icon: string; gap: string; stroke: number }> = {
  sm: { text: "text-[1.05rem] sm:text-[1.15rem]", icon: "h-6 w-6", gap: "gap-2", stroke: 1.6 },
  md: { text: "text-[1.1rem] sm:text-[1.3rem]", icon: "h-6 w-6 sm:h-7 sm:w-7", gap: "gap-2 sm:gap-2.5", stroke: 1.8 },
  lg: { text: "text-2xl sm:text-3xl", icon: "h-9 w-9", gap: "gap-3", stroke: 2.4 },
};

export function ThaliIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Outer thali plate */}
      <circle cx="16" cy="16" r="13.25" />
      {/* Three katoris arranged inside */}
      <circle cx="11.2" cy="12" r="2.9" />
      <circle cx="20.8" cy="12" r="2.9" />
      <circle cx="16" cy="20.4" r="2.9" />
    </svg>
  );
}

/**
 * Two-line wordmark built around one large "L":
 *
 *   Tha ┃ i
 *       ┗━━ PU
 *
 * The L's stem separates "Tha" from "i"; its foot runs along the second line into "PU".
 */
export default function Logo({ size = "md", showTagline = false, animate = false, onClick }: Props) {
  const reduce = useReducedMotion();
  const shouldAnimate = animate && !reduce;
  const styles = SIZE_CLASSES[size];

  // Always keep the visible end state as the target; only the starting point
  // depends on the intro. (Dropping `animate` once the intro ended could leave
  // letters stuck at opacity 0.)
  const fade = (delay: number, x = 0, y = 0) => ({
    initial: shouldAnimate ? { opacity: 0, x, y } : false,
    animate: { opacity: 1, x: 0, y: 0 },
    transition: { duration: 0.4, delay: shouldAnimate ? delay : 0, ease: "easeOut" as const },
  });

  return (
    <div className="inline-flex flex-col">
      <Link
        href="/"
        onClick={onClick}
        aria-label="ThaLiPU"
        className={`group relative inline-flex min-h-[44px] items-center py-1 ${styles.gap} text-ink`}
      >
        <ThaliIcon className={`${styles.icon} shrink-0 text-ink transition-colors duration-300 group-hover:text-terracotta`} />

        <span
          aria-hidden="true"
          className={`inline-grid grid-cols-[auto_auto] items-start font-serif font-normal leading-[0.92] tracking-[-0.02em] ${styles.text}`}
        >
          <motion.span {...fade(0)} className="pr-[0.16em] text-ink">
            Tha
          </motion.span>

          <span className="relative flex flex-col">
            {/* The L: stem from the cap line down, foot along the second line. */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute left-[0.02em] top-[0.1em] h-[calc(100%-0.28em)] w-[0.84em] overflow-visible text-terracotta"
            >
              <motion.path
                d="M0 0 V100 H100"
                fill="none"
                stroke="currentColor"
                strokeWidth={styles.stroke}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                initial={shouldAnimate ? { pathLength: 0 } : false}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, delay: shouldAnimate ? 0.12 : 0, ease: [0.65, 0, 0.35, 1] }}
              />
            </svg>
            <motion.span {...fade(0.3, 0, 4)} className="pl-[0.3em] text-ink">
              i
            </motion.span>
            <motion.span
              {...fade(0.62, -6)}
              className="pl-[0.98em] pt-[0.06em] text-terracotta transition-transform duration-300 ease-calm group-hover:translate-x-[0.06em]"
            >
              PU
            </motion.span>
          </span>
        </span>

        <motion.span
          aria-hidden="true"
          initial={shouldAnimate ? { scaleX: 0 } : false}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.52, delay: shouldAnimate ? 0.08 : 0, ease: "easeOut" }}
          className="absolute inset-x-0 bottom-0 h-px origin-left bg-divider"
        />
      </Link>

      {showTagline && (
        <span className="mt-1 hidden font-mono text-[0.65rem] uppercase tracking-[0.15em] text-ink-faint sm:block">
          Your LPU hostel menu, every meal.
        </span>
      )}
    </div>
  );
}
