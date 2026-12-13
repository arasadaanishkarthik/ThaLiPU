"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <span className="label">ThaLiPU</span>
      <h1 className="mt-4 font-serif text-3xl italic">Something went wrong in the kitchen.</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">The menu couldn&rsquo;t be shown right now. Please try again in a moment.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-full border border-ink px-5 py-2.5 font-mono text-[0.7rem] uppercase tracking-label transition-colors hover:bg-ink hover:text-paper"
      >
        Try again
      </button>
    </main>
  );
}
