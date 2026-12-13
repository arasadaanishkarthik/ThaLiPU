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

const SIZE_CLASSES: Record<LogoSize, { text: string; icon: string; gap: string }> = {
  sm: { text: "text-[1.2rem] sm:text-[1.35rem]", icon: "h-6 w-6", gap: "gap-2" },
  md: { text: "text-[1.25rem] sm:text-[1.6rem]", icon: "h-6 w-6 sm:h-7 sm:w-7", gap: "gap-2 sm:gap-2.5" },
  lg: { text: "text-3xl sm:text-4xl", icon: "h-9 w-9", gap: "gap-3" },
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

export default function Logo({ size = "md", showTagline = false, animate = false, onClick }: Props) {
  const reduce = useReducedMotion();
  const shouldAnimate = animate && !reduce;
  const styles = SIZE_CLASSES[size];

  const baseMotion = (delay: number, y = 0) =>
    shouldAnimate
      ? {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.34, delay, ease: "easeOut" as const },
        }
      : {};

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
          className={`inline-flex items-baseline font-serif font-medium leading-none tracking-[-0.02em] ${styles.text}`}
          style={{ fontVariationSettings: '"opsz" 72, "SOFT" 20' }}
        >
          <motion.span {...baseMotion(0)} className="text-ink">
            Tha
          </motion.span>
          <motion.span {...baseMotion(0.14, 5)} className="italic text-terracotta">
            L
          </motion.span>
          <motion.span {...baseMotion(0.03)} className="text-ink">
            i
          </motion.span>
          <motion.span {...baseMotion(0.2, 5)} className="italic text-terracotta">
            P
          </motion.span>
          <motion.span {...baseMotion(0.26, 5)} className="italic text-terracotta">
            U
          </motion.span>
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
