"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import MealIllustration from "./MealIllustration";

type Props = {
  eyebrow?: string;
  title?: string;
  message?: string;
  action?: ReactNode;
};

export default function EmptyState({
  eyebrow,
  title = "Menu not yet published for this day.",
  message = "Check another date from the strip above or check back once the mess publishes the schedule.",
  action,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      role="status"
      className="flex flex-col items-center px-4 py-10 text-center sm:py-16"
    >
      <MealIllustration meal="empty" draw className="h-16 w-16 text-ink-faint sm:h-20 sm:w-20" strokeWidth={1.3} />
      {eyebrow && (
        <span className="mt-5 font-sloop text-[1.65rem] leading-none text-terracotta">{eyebrow}</span>
      )}
      <h3 className="mt-3 max-w-md font-serif text-2xl leading-snug text-ink sm:text-[1.75rem]">
        {title}
      </h3>
      {message && <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-ink-soft">{message}</p>}
      {action && <div className="mt-7">{action}</div>}
    </motion.div>
  );
}
