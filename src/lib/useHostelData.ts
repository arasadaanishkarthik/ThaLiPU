"use client";

import { useMemo } from "react";
import { getMenuForHostel, hostels } from "@/data/hostels";
import type { HostelMenuData } from "./types";

export type HostelDataState =
  | { status: "none" }
  | { status: "error"; message: string }
  | { status: "ready"; data: HostelMenuData };

/**
 * Resolves each hostel's menu synchronously from the shared `menus` map so
 * identical menus (e.g., all 10 hostels sharing `boys-hostel-menu`) are loaded
 * once in memory and shared without network overhead or duplication.
 */
export function useHostelData(): (id: string) => HostelDataState {
  const map = useMemo(() => {
    const entries: Record<string, HostelDataState> = {};
    for (const h of hostels) {
      try {
        const data = getMenuForHostel(h);
        entries[h.id] = data ? { status: "ready", data } : { status: "none" };
      } catch (e: unknown) {
        console.error(`[thalipu] failed to load menu for ${h.id}`, e);
        entries[h.id] = {
          status: "error",
          message: e instanceof Error ? e.message : String(e),
        };
      }
    }
    return entries;
  }, []);

  return (id: string) => map[id] ?? { status: "none" };
}
