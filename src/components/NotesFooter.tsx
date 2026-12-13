"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useState } from "react";

/** The sheet's notes, shown exactly as written, in a quiet collapsible footer. */
export default function NotesFooter({ notes }: { notes: string[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!notes.length) return null;

  return (
    <section className="border-y border-hairline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="group flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <span className="flex items-baseline gap-3">
          <span className="font-serif text-xl italic sm:text-2xl">Notes</span>
          <span className="label">{String(notes.length).padStart(2, "0")} from the mess sheet</span>
        </span>
        <motion.span
          aria-hidden
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.4 }}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-lg leading-none transition-colors group-hover:border-ink"
        >
          +
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <ol className="grid gap-4 pb-7 sm:grid-cols-2 sm:gap-x-10">
              {notes.map((note, i) => (
                <li key={i} className="flex gap-4">
                  <span className="label pt-1">No. {String(i + 1).padStart(2, "0")}</span>
                  <p className="text-[0.95rem] leading-relaxed text-ink-soft">{note}</p>
                </li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
