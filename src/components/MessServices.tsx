"use client";

import { motion } from "framer-motion";
import type { HostelMenuData } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function MessServices({ services: s }: { services: NonNullable<HostelMenuData["messServices2026_27"]> }) {
  const path = s.optInPath;
  return (
    <section aria-labelledby="services-heading" className="pt-16 sm:pt-24">
      <div className="flex flex-col gap-2 border-b border-hairline pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="label">Mess Services</span>
          <h2 id="services-heading" className="mt-2 font-serif text-4xl leading-none sm:text-5xl">
            2026&ndash;27
          </h2>
        </div>
        {s.tagline && (
          <p className="font-sloop text-[clamp(1.55rem,4vw,2.1rem)] leading-none text-terracotta">
            {s.tagline}
          </p>
        )}
      </div>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {s.services.map((svc, i) => (
          <motion.li
            key={svc.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, delay: i * 0.06, ease: EASE }}
            className="card-paper flex flex-col rounded-[6px] border border-hairline p-5 sm:p-6"
          >
            <span className="flex items-start justify-between gap-3">
              <span className="label">No. {String(i + 1).padStart(2, "0")}</span>
              {svc.badge && (
                <span className="rounded-full border border-terracotta/50 px-2.5 py-0.5 font-mono text-[0.58rem] uppercase tracking-label text-terracotta-deep">
                  {svc.badge}
                </span>
              )}
              {svc.optIn && !svc.badge && <span className="label !text-[0.58rem] !text-olive">Opt in via UMS</span>}
            </span>
            <h3 className="mt-6 font-serif text-2xl leading-tight">{svc.name}</h3>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{svc.description}</p>
          </motion.li>
        ))}
      </ul>

      {path && (
        <div className="mt-10 rounded-[6px] border border-hairline p-5 sm:p-8">
          <span className="label">{path.title ?? "How to opt in"}</span>
          <p className="mt-2 font-serif text-xl leading-snug sm:text-2xl">
            For <span className="text-terracotta">{path.appliesTo.join(", ").replace(/, ([^,]*)$/, " and $1")}</span> only.
          </p>
          <ol className="mt-6 flex flex-col gap-3 md:flex-row md:items-stretch md:gap-0">
            {path.steps.map((step, i) => (
              <li key={i} className="flex items-center md:flex-1">
                <span className="flex w-full items-center gap-3 border-l-2 border-terracotta/70 bg-paper-deep/50 px-4 py-3 md:h-full md:flex-col md:items-start md:gap-2">
                  <span className="font-mono text-[0.62rem] uppercase tracking-label text-ink-faint">Step {i + 1}</span>
                  <span className={`font-serif leading-snug ${i === path.steps.length - 1 ? "text-base text-ink-soft" : "text-lg"}`}>{step}</span>
                </span>
                {i < path.steps.length - 1 && (
                  <span aria-hidden className="hidden px-2 text-ink-faint md:block">
                    &rarr;
                  </span>
                )}
              </li>
            ))}
          </ol>
          {path.note && <p className="mt-5 text-sm leading-relaxed text-ink-soft">{path.note}</p>}
        </div>
      )}

      {s.cafeNote && (
        <p className="mt-8 flex items-start gap-3 border-t border-hairline pt-5 font-serif text-lg text-ink-soft">
          <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron" />
          {s.cafeNote}
        </p>
      )}
    </section>
  );
}
