"use client";

import HostelCard from "./HostelCard";
import type { HostelConfig } from "@/config/hostels";

export type CardHint = {
  eyebrow: string;
  text: string;
  muted?: boolean;
  isServing?: boolean;
  hasMenu: boolean;
};

type Props = {
  hostels: HostelConfig[];
  hintFor: (id: string) => CardHint;
  defaultHostel: string | null;
  activeHostelId: string | null;
  playIntro: boolean;
  onOpen: (id: string, el: HTMLElement) => void;
};

export default function HostelGrid({
  hostels,
  hintFor,
  defaultHostel,
  activeHostelId,
  playIntro,
  onOpen,
}: Props) {
  return (
    <section aria-labelledby="hostels-heading" className="mt-6 sm:mt-9">
      <div className="mb-4 flex items-end justify-between gap-4 border-b border-divider pb-2.5 sm:mb-5 sm:pb-3">
        <div>
          <h2
            id="hostels-heading"
            className="inline-flex items-baseline gap-2.5 font-serif text-[clamp(1.6rem,4.5vw,2.2rem)] leading-none text-ink sm:gap-3"
          >
            <span className="font-sloop text-[1.28em] leading-[0.82] text-terracotta">
              The
            </span>
            <span>Hostels</span>
          </h2>
        </div>
        <span className="label">No. 01 &mdash; {String(hostels.length).padStart(2, "0")}</span>
      </div>

      <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {hostels.map((h, i) => {
          const hint = hintFor(h.id);
          return (
            <HostelCard
              key={h.id}
              id={h.id}
              index={i}
              name={h.name}
              eyebrow={hint.eyebrow}
              hint={hint.text}
              hintMuted={!!hint.muted}
              isServing={!!hint.isServing}
              hasMenu={hint.hasMenu}
              image={h.image}
              isDefault={h.id === defaultHostel}
              isActive={h.id === activeHostelId}
              intro={playIntro}
              onOpen={onOpen}
            />
          );
        })}
      </ul>
    </section>
  );
}
