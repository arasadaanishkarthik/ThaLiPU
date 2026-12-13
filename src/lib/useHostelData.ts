"use client";

import { useEffect, useState } from "react";
import { HOSTELS_WITH_DATA, loadHostelData } from "@/data/hostels";
import type { HostelMenuData } from "./types";

export type HostelDataState =
  | { status: "none" } // no data file: "coming soon"
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: HostelMenuData };

/** Loads every hostel that has a data file. Failures are kept per hostel and never throw. */
export function useHostelData(): (id: string) => HostelDataState {
  const [states, setStates] = useState<Record<string, HostelDataState>>(() =>
    Object.fromEntries(HOSTELS_WITH_DATA.map((id) => [id, { status: "loading" } as HostelDataState]))
  );

  useEffect(() => {
    let alive = true;
    for (const id of HOSTELS_WITH_DATA) {
      loadHostelData(id)
        .then((data) => {
          if (!alive) return;
          setStates((s) => ({ ...s, [id]: data ? { status: "ready", data } : { status: "none" } }));
        })
        .catch((e: unknown) => {
          if (!alive) return;
          console.error(`[menu] failed to load ${id}`, e);
          setStates((s) => ({ ...s, [id]: { status: "error", message: e instanceof Error ? e.message : String(e) } }));
        });
    }
    return () => {
      alive = false;
    };
  }, []);

  return (id: string) => states[id] ?? { status: "none" };
}
