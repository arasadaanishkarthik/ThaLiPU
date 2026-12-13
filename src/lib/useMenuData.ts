"use client";

import { useEffect, useState } from "react";
import { DEFAULT_MEAL_TIMINGS, type MenuJson } from "./messMenu";
import { withBasePath } from "./paths";

export type MenuLoadState =
  | { status: "loading"; data: null }
  | { status: "ready"; data: MenuJson }
  | { status: "error"; data: null; message: string };

export function useMenuData(): MenuLoadState {
  const [state, setState] = useState<MenuLoadState>({ status: "loading", data: null });

  useEffect(() => {
    let active = true;
    fetch(withBasePath("/data/menu.json"), { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as Partial<MenuJson>;
        if (!Array.isArray(json.hostels)) {
          throw new Error("Invalid menu.json format: missing hostels array");
        }
        const normalized: MenuJson = {
          hostels: json.hostels,
          mealTimings: {
            ...DEFAULT_MEAL_TIMINGS,
            ...(json.mealTimings ?? {}),
          },
        };
        if (active) setState({ status: "ready", data: normalized });
      })
      .catch((err: unknown) => {
        console.error("[thalipu] Failed to load /data/menu.json", err);
        if (active) {
          setState({
            status: "error",
            data: null,
            message: err instanceof Error ? err.message : "Could not load menu data",
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
