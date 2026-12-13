import { HOSTELS } from "@/config/hostels";

export const DEFAULT_HOSTEL_STORAGE_KEY = "thalipu-hostel";
export const LEGACY_HOSTEL_STORAGE_KEYS = [
  "mess-register-hostel",
  "mess:lastHostel",
  "messora:lastHostel",
] as const;

type StorageReader = Pick<Storage, "getItem" | "setItem">;
type StorageWriter = Pick<Storage, "setItem">;
type StorageRemover = Pick<Storage, "removeItem">;

/** Normalize raw or legacy hostel IDs (e.g. `h1`..`h10`) against configured hostels. */
export function resolveHostelId(raw: string | null): string | null {
  if (!raw) return null;
  const normalized = /^h([1-9]|10)$/.test(raw) ? `b${raw}` : raw;
  return HOSTELS.some((h) => h.id === normalized) ? normalized : null;
}

/** Read the user's saved default hostel, migrating legacy keys once if present. */
export function readDefaultHostel(storage?: StorageReader | null): string | null {
  const store = storage ?? (typeof window !== "undefined" ? window.localStorage : null);
  if (!store) return null;

  try {
    const saved = resolveHostelId(store.getItem(DEFAULT_HOSTEL_STORAGE_KEY));
    if (saved) return saved;

    for (const oldKey of LEGACY_HOSTEL_STORAGE_KEYS) {
      const candidate = resolveHostelId(store.getItem(oldKey));
      if (candidate) {
        store.setItem(DEFAULT_HOSTEL_STORAGE_KEY, candidate);
        return candidate;
      }
    }
  } catch {
    return null;
  }

  return null;
}

/** Persist a validated hostel ID as the user's default hostel. */
export function saveDefaultHostel(id: string, storage?: StorageWriter | null): string | null {
  const resolved = resolveHostelId(id);
  if (!resolved) return null;

  const store = storage ?? (typeof window !== "undefined" ? window.localStorage : null);
  if (!store) return resolved;

  try {
    store.setItem(DEFAULT_HOSTEL_STORAGE_KEY, resolved);
  } catch {
    // Ignore storage quota/privacy errors and still update in-memory state.
  }

  return resolved;
}

/** Remove the saved default hostel (and any legacy keys so it does not re-migrate). */
export function clearDefaultHostel(storage?: StorageRemover | null): void {
  const store = storage ?? (typeof window !== "undefined" ? window.localStorage : null);
  if (!store) return;

  try {
    store.removeItem(DEFAULT_HOSTEL_STORAGE_KEY);
    for (const oldKey of LEGACY_HOSTEL_STORAGE_KEYS) {
      store.removeItem(oldKey);
    }
  } catch {
    // Ignore storage access errors.
  }
}
