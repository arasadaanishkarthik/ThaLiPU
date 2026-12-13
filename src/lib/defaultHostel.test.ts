import { describe, expect, it } from "vitest";
import {
  clearDefaultHostel,
  DEFAULT_HOSTEL_STORAGE_KEY,
  LEGACY_HOSTEL_STORAGE_KEYS,
  readDefaultHostel,
  resolveHostelId,
  saveDefaultHostel,
} from "./defaultHostel";

function createMemoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}

describe("defaultHostel helpers", () => {
  it("resolves valid hostel IDs and maps legacy h1..h10 IDs", () => {
    expect(resolveHostelId("bh1")).toBe("bh1");
    expect(resolveHostelId("bh10")).toBe("bh10");
    expect(resolveHostelId("h3")).toBe("bh3");
    expect(resolveHostelId("h10")).toBe("bh10");
    expect(resolveHostelId("invalid")).toBeNull();
    expect(resolveHostelId(null)).toBeNull();
  });

  it("reads saved default hostel and migrates legacy keys", () => {
    const store = createMemoryStorage({ [LEGACY_HOSTEL_STORAGE_KEYS[0]]: "h4" });
    expect(readDefaultHostel(store)).toBe("bh4");
    expect(store.dump()[DEFAULT_HOSTEL_STORAGE_KEY]).toBe("bh4");
  });

  it("saves and switches default hostel cleanly", () => {
    const store = createMemoryStorage();
    expect(saveDefaultHostel("bh2", store)).toBe("bh2");
    expect(readDefaultHostel(store)).toBe("bh2");

    expect(saveDefaultHostel("bh7", store)).toBe("bh7");
    expect(readDefaultHostel(store)).toBe("bh7");

    expect(saveDefaultHostel("unknown", store)).toBeNull();
    expect(readDefaultHostel(store)).toBe("bh7");
  });

  it("clears both current and legacy keys so removed defaults do not return", () => {
    const store = createMemoryStorage({
      [DEFAULT_HOSTEL_STORAGE_KEY]: "bh5",
      [LEGACY_HOSTEL_STORAGE_KEYS[1]]: "h2",
    });

    clearDefaultHostel(store);
    expect(readDefaultHostel(store)).toBeNull();
    expect(store.dump()).toEqual({});
  });
});
