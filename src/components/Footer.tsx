"use client";

export default function Footer() {
  return (
    <footer className="mt-14 grid gap-3 border-t border-divider pt-6 sm:grid-cols-2">
      <p className="font-mono text-[0.72rem] uppercase tracking-[0.14em] leading-relaxed text-ink-faint">
        ThaLiPU &middot; Student-made project &middot; Not affiliated with LPU
      </p>
      <p className="label sm:text-right">All timings in IST (Asia/Kolkata)</p>
    </footer>
  );
}
