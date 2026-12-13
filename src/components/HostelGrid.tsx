"use client";

import HostelCard from "./HostelCard";
import type { HostelConfig } from "@/config/hostels";

type CardHint = {
  text: string;
  muted?: boolean;
  hasMenu: boolean;
};

type Props = {
  hostels: HostelConfig[];
  hintFor: (id: string) => CardHint;
  lastHostel: string | null;
  activeHostelId: string | null;
  playIntro: boolean;
  onOpen: (id: string, el: HTMLElement) => void;
};

export default function HostelGrid({
  hostels,
  hintFor,
  lastHostel,
  activeHostelId,
  playIntro,
  onOpen,
}: Props) {
  return (
    <section aria-labelledby="hostels-heading" className="mt-6 sm:mt-9">
      <div className="mb-4 flex items-end justify-between gap-4 border-b border-divider pb-2.5 sm:mb-5 sm:pb-3">
        <div>
          <h2 id="hostels-heading" className="font-serif text-2xl italic text-ink sm:text-[1.85rem]">
            The Hostels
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
              hint={hint.text}
              hintMuted={!!hint.muted}
              hasMenu={hint.hasMenu}
              isYours={h.id === lastHostel}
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
