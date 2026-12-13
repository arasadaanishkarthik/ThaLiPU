"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

type Props = {
  id: string;
  index: number;
  name: string;
  eyebrow: string;
  hint: string;
  hintMuted: boolean;
  isServing?: boolean;
  hasMenu: boolean;
  isYours: boolean;
  isActive: boolean;
  intro: boolean;
  onOpen: (id: string, el: HTMLElement) => void;
};

const EASE = [0.22, 1, 0.36, 1] as const;

export default function HostelCard({
  id,
  index,
  name,
  eyebrow,
  hint,
  hintMuted,
  isServing = false,
  hasMenu,
  isYours,
  isActive,
  intro,
  onOpen,
}: Props) {
  const num = String(index + 1).padStart(2, "0");
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      setCanHover(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
    }
  }, []);

  return (
    <motion.li
      className="list-none"
      initial={intro ? { opacity: 0, y: 18 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, delay: intro ? 0.38 + index * 0.045 : 0, ease: EASE }}
    >
      <motion.button
        type="button"
        layoutId={isActive ? undefined : `hostel-card-${id}`}
        data-hostel-card={id}
        onClick={(e) => onOpen(id, e.currentTarget)}
        aria-label={`${name}. ${hasMenu ? "View today's mess menu" : "Menu not yet published"}`}
        initial="rest"
        animate="rest"
        whileHover={canHover ? "hover" : undefined}
        whileTap={{ scale: 0.985 }}
        variants={{
          rest: { y: 0, backgroundColor: "#FBF8F2", borderColor: "#DDD3C5" },
          hover: { y: -4, backgroundColor: "#F6EFE4", borderColor: "rgba(198, 93, 59, 0.45)" },
        }}
        transition={{ duration: 0.4, ease: EASE }}
        className="group relative flex h-full min-h-[12.25rem] w-full flex-col rounded-[4px] border border-divider bg-paper-card p-3 text-left sm:min-h-[16rem] sm:p-5 lg:min-h-[17.5rem]"
      >
        <span className="flex items-center justify-between gap-1.5">
          <span className="label !text-[0.64rem] sm:!text-[0.7rem]">No. {num}</span>
          {isYours && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-terracotta sm:text-[0.66rem]">
              <span className="h-1.5 w-1.5 rounded-full bg-saffron" aria-hidden />
              Yours
            </span>
          )}
        </span>

        <motion.span
          aria-hidden
          layout="position"
          layoutId={isActive ? undefined : `hostel-num-${id}`}
          variants={{ rest: { x: 0, color: "#1F1B16" }, hover: { x: 6, color: "#C65D3B" } }}
          transition={{ duration: 0.45, ease: EASE }}
          className="mt-2 block font-serif text-[clamp(2.5rem,11vw,4.75rem)] font-normal leading-[0.88] tracking-tight sm:mt-4"
        >
          {num}
        </motion.span>

        <span className="mt-auto block pt-3 sm:pt-5">
          <motion.span
            layout="position"
            layoutId={isActive ? undefined : `hostel-name-${id}`}
            className="block truncate font-serif text-[clamp(1rem,4.4vw,1.35rem)] leading-tight text-ink"
          >
            {name}
          </motion.span>

          <span className="relative mt-1.5 block h-px w-full bg-divider sm:mt-2">
            <motion.span
              aria-hidden
              className="absolute inset-0 origin-left bg-terracotta"
              variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }}
              transition={{ duration: 0.5, ease: EASE }}
            />
          </span>

          <span className="mt-2.5 block sm:mt-3">
            <span className="flex items-center gap-1.5 label !text-[0.62rem] sm:!text-[0.66rem]">
              {isServing && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-olive" aria-hidden />}
              <span className={`truncate ${isServing ? "text-olive" : ""}`}>{eyebrow}</span>
            </span>
            <span
              className={`mt-1 line-clamp-2 block min-h-[2.6em] text-[0.82rem] leading-snug sm:text-[0.9rem] ${
                hintMuted ? "text-ink-faint" : "text-ink-soft"
              }`}
            >
              {hint}
            </span>
          </span>

          <span className="mt-2.5 flex items-center justify-between border-t border-divider/70 pt-2 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-ink-faint transition-colors duration-300 group-hover:text-terracotta sm:mt-3 sm:pt-2.5 sm:text-[0.68rem]">
            <span>View Menu</span>
            <ArrowRight
              className="h-3 w-3 transition-transform duration-300 ease-calm group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </span>
      </motion.button>
    </motion.li>
  );
}
