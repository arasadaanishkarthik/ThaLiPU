"use client";

import { useEffect, useState } from "react";

/**
 * Current time, client-only (null during SSR to avoid hydration mismatches).
 * Pass `enabled = false` to stop ticking (and re-rendering) while off screen.
 */
export function useNow(intervalMs = 1000, enabled = true): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    if (!enabled) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, enabled]);
  return now;
}
