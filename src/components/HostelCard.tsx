"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { withBasePath } from "@/lib/paths";

type Props = {
  id: string;
  index: number;
  name: string;
  eyebrow: string;
  hint: string;
  hintMuted: boolean;
  isServing?: boolean;
  hasMenu: boolean;
  image?: string | null;
  isDefault: boolean;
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
  image,
  isDefault,
  isActive,
  intro,
  onOpen,
}: Props) {
  const num = String(index + 1).padStart(2, "0");
  const [canHover, setCanHover] = useState(false);
  const imageSrc = image ? withBasePath(image) : null;

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      setCanHover(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
    }
  }, []);

  const cardVariants = imageSrc
    ? {
        rest: { y: 0, borderColor: "rgba(31, 27, 22, 0.35)" },
        hover: { y: -4, borderColor: "rgba(198, 93, 59, 0.8)" },
      }
    : {
        rest: { y: 0, backgroundColor: "#FBF8F2", borderColor: "#DDD3C5" },
        hover: { y: -4, backgroundColor: "#F6EFE4", borderColor: "rgba(198, 93, 59, 0.45)" },
      };

  const numVariants = imageSrc
    ? { rest: { x: 0, color: "#FBF8F2" }, hover: { x: 6, color: "#EBCB8B" } }
    : { rest: { x: 0, color: "#1F1B16" }, hover: { x: 6, color: "#C65D3B" } };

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
        variants={cardVariants}
        transition={{ duration: 0.4, ease: EASE }}
        className={`group relative flex h-full min-h-[12.25rem] w-full flex-col overflow-hidden rounded-[4px] border p-3 text-left sm:min-h-[16rem] sm:p-5 lg:min-h-[17.5rem] ${
          imageSrc ? "border-ink/30 bg-ink" : "border-divider bg-paper-card"
        }`}
      >
        {imageSrc && (
          <>
            <img
              src={imageSrc}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_20%] transition-transform duration-500 ease-calm group-hover:scale-[1.04]"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1410]/92 via-[#1A1410]/60 to-[#1A1410]/35"
            />
          </>
        )}

        <span className="relative z-10 flex items-center justify-between gap-1.5">
          <span className={`label !text-[0.64rem] sm:!text-[0.7rem] ${imageSrc ? "!text-paper/85" : ""}`}>
            No. {num}
          </span>
          {isDefault && (
            <span
              className={`inline-flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] sm:text-[0.66rem] ${
                imageSrc ? "text-saffron-soft" : "text-terracotta"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-saffron" aria-hidden />
              Default
            </span>
          )}
        </span>

        <motion.span
          aria-hidden
          layout="position"
          layoutId={isActive ? undefined : `hostel-num-${id}`}
          variants={numVariants}
          transition={{ duration: 0.45, ease: EASE }}
          className="relative z-10 mt-2 block font-serif text-[clamp(2.5rem,11vw,4.75rem)] font-normal leading-[0.88] tracking-tight sm:mt-4"
        >
          {num}
        </motion.span>

        <span className="relative z-10 mt-auto block pt-3 sm:pt-5">
          <motion.span
            layout="position"
            layoutId={isActive ? undefined : `hostel-name-${id}`}
            className={`block truncate font-serif text-[clamp(1rem,4.4vw,1.35rem)] leading-tight ${
              imageSrc ? "text-paper-card" : "text-ink"
            }`}
          >
            {name}
          </motion.span>

          <span className={`relative mt-1.5 block h-px w-full sm:mt-2 ${imageSrc ? "bg-white/25" : "bg-divider"}`}>
            <motion.span
              aria-hidden
              className={`absolute inset-0 origin-left ${imageSrc ? "bg-saffron-soft" : "bg-terracotta"}`}
              variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }}
              transition={{ duration: 0.5, ease: EASE }}
            />
          </span>

          <span className="mt-2.5 block sm:mt-3">
            <span
              className={`flex items-center gap-1.5 label !text-[0.62rem] sm:!text-[0.66rem] ${
                imageSrc ? "!text-paper/80" : ""
              }`}
            >
              {isServing && (
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${imageSrc ? "bg-[#A9C46C]" : "bg-olive"}`}
                  aria-hidden
                />
              )}
              <span className={`truncate ${isServing ? (imageSrc ? "text-[#C8DF8A]" : "text-olive") : ""}`}>
                {eyebrow}
              </span>
            </span>
            <span
              className={`mt-1 line-clamp-2 block min-h-[2.6em] text-[0.82rem] leading-snug sm:text-[0.9rem] ${
                imageSrc
                  ? hintMuted
                    ? "text-paper/70"
                    : "text-paper/90"
                  : hintMuted
                    ? "text-ink-faint"
                    : "text-ink-soft"
              }`}
            >
              {hint}
            </span>
          </span>

          <span
            className={`mt-2.5 flex items-center justify-between border-t pt-2 font-mono text-[0.64rem] uppercase tracking-[0.14em] transition-colors duration-300 sm:mt-3 sm:pt-2.5 sm:text-[0.68rem] ${
              imageSrc
                ? "border-white/20 text-paper/85 group-hover:text-saffron-soft"
                : "border-divider/70 text-ink-faint group-hover:text-terracotta"
            }`}
          >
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
