"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Masked slide-up reveal, one line at a time.
 * Uses generous vertical padding so Sloop script ascenders and descenders never clip.
 */
export default function RevealText({
  lines,
  play = true,
  delay = 0,
  className,
  lineClassName,
}: {
  lines: ReactNode[];
  play?: boolean;
  delay?: number;
  className?: string;
  lineClassName?: string;
}) {
  return (
    <span className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden px-1 py-[0.34em] -my-[0.34em]">
          <motion.span
            className={`block ${lineClassName ?? ""}`}
            initial={play ? { y: "105%", opacity: 0 } : false}
            animate={{ y: "0%", opacity: 1 }}
            transition={{ duration: 0.9, delay: delay + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
