"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** Masked slide-up reveal, one line at a time. */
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
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className={`block ${lineClassName ?? ""}`}
            initial={play ? { y: "105%" } : false}
            animate={{ y: "0%" }}
            transition={{ duration: 1.05, delay: delay + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
