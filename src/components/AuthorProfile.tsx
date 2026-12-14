"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { SITE } from "@/config/hostels";

const EASE = [0.22, 1, 0.36, 1] as const;

function LinkedInMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

/** "Made by" badge for the navbar; opens a small card with the author's details. */
export default function AuthorProfile() {
  const { name, initials, linkedin } = SITE.author;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={cardId}
        aria-label={`About the author, ${name}`}
        className="group flex min-h-[44px] items-center gap-2.5 rounded-full border border-divider bg-paper-card py-1 pl-1 pr-1 transition-[border-color,box-shadow] duration-300 hover:border-terracotta/50 hover:shadow-[0_6px_18px_-10px_rgba(198,93,59,0.6)] sm:pr-3.5"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-terracotta to-terracotta-deep font-serif text-[0.95rem] tracking-wide text-paper-card shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-transform duration-300 ease-calm group-hover:scale-105">
          {initials}
        </span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block font-mono text-[0.55rem] uppercase tracking-label text-ink-faint">Made by</span>
          <span className="block font-serif text-[0.95rem] text-ink">{name}</span>
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={cardId}
            role="dialog"
            aria-label={`About ${name}`}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.15 } }}
            transition={{ duration: 0.28, ease: EASE }}
            style={{ transformOrigin: "top right" }}
            className="card-lux absolute right-0 top-[calc(100%+0.6rem)] z-50 w-[min(18.5rem,calc(100vw-2rem))] overflow-hidden rounded-[14px] border border-divider/80"
          >
            <span aria-hidden className="block h-[3px] bg-gradient-to-r from-olive/70 via-saffron to-terracotta/80" />
            <div className="p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-terracotta to-terracotta-deep font-serif text-lg text-paper-card">
                  {initials}
                </span>
                <div className="min-w-0">
                  <span className="label block !text-[0.58rem]">Designed &amp; built by</span>
                  <span className="mt-0.5 block font-serif text-xl leading-tight text-ink">{name}</span>
                </div>
              </div>
              <p className="mt-3 font-serif text-[0.92rem] leading-snug text-ink-soft">
                Creator of {SITE.title}, the LPU hostel mess menu.
              </p>
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-4 flex min-h-[44px] items-center justify-between gap-2 rounded-full bg-[#0A66C2] px-4 py-2 text-white transition-[background-color,transform] duration-300 ease-calm hover:-translate-y-0.5 hover:bg-[#004182]"
              >
                <span className="inline-flex items-center gap-2 font-mono text-[0.66rem] uppercase tracking-label">
                  <LinkedInMark />
                  Connect on LinkedIn
                </span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
