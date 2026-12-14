"use client";

import { motion } from "framer-motion";
import Logo from "./Logo";
import AuthorProfile from "./AuthorProfile";
import { SITE } from "@/config/hostels";

type Props = {
  playIntro: boolean;
};

export default function Navbar({ playIntro }: Props) {
  return (
    <motion.header
      initial={playIntro ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative z-30 border-b border-divider"
    >
      <div className="flex items-center justify-between gap-2 py-2.5 sm:gap-4 sm:py-3.5">
        <div className="shrink-0">
          <Logo size="md" animate={playIntro} />
        </div>

        <p className="hidden text-center font-mono text-[0.72rem] uppercase tracking-[0.14em] text-ink-faint md:block">
          {SITE.tagline}
        </p>

        <div className="shrink-0">
          <AuthorProfile />
        </div>
      </div>
    </motion.header>
  );
}
