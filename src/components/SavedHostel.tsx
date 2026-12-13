"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Bookmark, BookmarkCheck, ChevronDown, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { HostelConfig } from "@/config/hostels";
import { withBasePath } from "@/lib/paths";

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = {
  hostels: HostelConfig[];
  hostel: HostelConfig | null;
  index: number;
  preview: string;
  previewLabel: string;
  playIntro: boolean;
  onOpen: (id: string, el: HTMLElement) => void;
  onSelectDefault: (id: string) => void;
  onClearDefault: () => void;
};

export default function SavedHostel({
  hostels,
  hostel,
  index,
  preview,
  previewLabel,
  playIntro,
  onOpen,
  onSelectDefault,
  onClearDefault,
}: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const num = hostel ? String(index + 1).padStart(2, "0") : "";
  const imageSrc = hostel?.image ? withBasePath(hostel.image) : null;

  useEffect(() => {
    if (!pickerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPickerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pickerOpen]);

  return (
    <motion.section
      initial={playIntro ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, delay: playIntro ? 0.46 : 0, ease: EASE }}
      aria-label="Your Default Hostel"
      className="mt-5 sm:mt-7"
    >
      <div className="card-paper relative overflow-hidden rounded-[4px] border border-divider">
        <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-terracotta" />

        {hostel ? (
          <div className="flex flex-col sm:flex-row sm:items-stretch">
            <button
              type="button"
              onClick={(e) => onOpen(hostel.id, e.currentTarget)}
              className={`group relative flex min-h-[52px] min-w-0 flex-1 flex-col gap-2 overflow-hidden px-4 py-3 text-left transition-colors duration-300 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-4 ${
                imageSrc ? "bg-ink" : "hover:bg-paper-deep/50"
              }`}
            >
              {imageSrc && (
                <>
                  <img
                    src={imageSrc}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_25%] transition-transform duration-500 ease-calm group-hover:scale-[1.02]"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A1410]/92 via-[#1A1410]/78 to-[#1A1410]/65"
                  />
                </>
              )}

              <div className="relative z-10 flex items-center justify-between gap-2 sm:shrink-0">
                <span className="flex items-center gap-2">
                  <BookmarkCheck
                    className={`h-3.5 w-3.5 shrink-0 ${imageSrc ? "text-saffron-soft" : "text-terracotta"}`}
                    aria-hidden
                  />
                  <span className={`label ${imageSrc ? "!text-saffron-soft" : "!text-terracotta"}`}>
                    Default Hostel
                  </span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-mono text-[0.62rem] uppercase tracking-label sm:hidden ${
                    imageSrc ? "text-paper-card" : "text-ink"
                  }`}
                >
                  View Menu
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </span>
              </div>

              <span
                className={`relative z-10 hidden h-7 w-px sm:block ${imageSrc ? "bg-white/25" : "bg-divider"}`}
                aria-hidden
              />

              <div className="relative z-10 flex min-w-0 flex-1 items-baseline gap-3 sm:items-center sm:gap-5">
                <span
                  className={`shrink-0 font-serif text-2xl font-normal leading-none sm:text-3xl ${
                    imageSrc ? "text-paper-card" : "text-ink"
                  }`}
                >
                  {num}
                </span>

                <div className="min-w-0 flex-1">
                  <span
                    className={`block truncate font-serif text-lg leading-tight sm:text-xl ${
                      imageSrc ? "text-paper-card" : "text-ink"
                    }`}
                  >
                    {hostel.name}
                  </span>
                  <span
                    className={`mt-0.5 block truncate text-[0.84rem] sm:text-[0.92rem] ${
                      imageSrc ? "text-paper/80" : "text-ink-faint"
                    }`}
                  >
                    <span
                      className={`font-mono text-[0.66rem] uppercase tracking-[0.12em] ${
                        imageSrc ? "text-paper-card" : "text-ink-soft"
                      }`}
                    >
                      {previewLabel}
                    </span>
                    {" · "}
                    {preview}
                  </span>
                </div>
              </div>

              <span
                className={`relative z-10 hidden shrink-0 items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.14em] transition-colors sm:inline-flex ${
                  imageSrc
                    ? "text-paper-card group-hover:text-saffron-soft"
                    : "text-ink group-hover:text-terracotta"
                }`}
              >
                <span>View Menu</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 ease-calm group-hover:translate-x-1"
                  aria-hidden
                />
              </span>
            </button>

            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-divider px-4 py-2 sm:border-l sm:border-t-0 sm:px-4 sm:py-0">
              <button
                type="button"
                onClick={() => setPickerOpen((open) => !open)}
                aria-expanded={pickerOpen}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-divider bg-paper px-3 py-1.5 font-mono text-[0.64rem] uppercase tracking-label text-ink transition-colors hover:border-terracotta/60 hover:text-terracotta"
              >
                <span>{pickerOpen ? "Close" : "Change"}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${pickerOpen ? "rotate-180" : ""}`}
                  aria-hidden
                />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPickerOpen(false);
                  onClearDefault();
                }}
                aria-label="Clear default hostel"
                title="Clear default hostel"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-divider bg-paper px-2.5 py-1.5 font-mono text-[0.62rem] uppercase tracking-label text-ink-faint transition-colors hover:border-ink hover:text-ink"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
                <span className="sm:hidden">Clear</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-4">
            <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
              <Bookmark className="mt-0.5 h-4 w-4 shrink-0 text-terracotta sm:mt-0" aria-hidden />
              <div className="min-w-0">
                <span className="label block !text-terracotta">Default Hostel</span>
                <p className="mt-0.5 text-[0.88rem] leading-snug text-ink-soft sm:text-[0.95rem]">
                  No default hostel set. Pick yours to keep it pinned here across visits.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPickerOpen((open) => !open)}
              aria-expanded={pickerOpen}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-ink bg-paper px-4 py-1.5 font-mono text-[0.66rem] uppercase tracking-label text-ink transition-colors hover:bg-ink hover:text-paper sm:self-auto"
            >
              <span>{pickerOpen ? "Close" : "Choose Default"}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${pickerOpen ? "rotate-180" : ""}`}
                aria-hidden
              />
            </button>
          </div>
        )}

        <AnimatePresence initial={false}>
          {pickerOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="overflow-hidden border-t border-divider bg-paper/70"
            >
              <div className="px-4 py-4 sm:px-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="label">Select your default hostel</span>
                  {hostel && (
                    <button
                      type="button"
                      onClick={() => {
                        onClearDefault();
                        setPickerOpen(false);
                      }}
                      className="font-mono text-[0.62rem] uppercase tracking-label text-ink-faint underline underline-offset-4 transition-colors hover:text-terracotta"
                    >
                      Clear default
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
                  {hostels.map((h, i) => {
                    const isSelected = hostel?.id === h.id;
                    const itemNum = String(i + 1).padStart(2, "0");
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => {
                          onSelectDefault(h.id);
                          setPickerOpen(false);
                        }}
                        aria-pressed={isSelected}
                        className={`flex min-h-[44px] items-center gap-2.5 rounded-[4px] border px-3 py-2 text-left transition-colors ${
                          isSelected
                            ? "border-terracotta bg-terracotta/10 text-ink"
                            : "border-divider bg-paper-card text-ink hover:border-terracotta/50 hover:bg-paper-deep/50"
                        }`}
                      >
                        <span
                          className={`shrink-0 font-serif text-lg leading-none ${
                            isSelected ? "text-terracotta" : "text-ink-faint"
                          }`}
                        >
                          {itemNum}
                        </span>
                        <span className="min-w-0 flex-1 truncate font-serif text-sm">{h.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
