import manifest from "@/data/hostels/images.json";
import { withBasePath } from "./paths";

/** One width-tagged variant: [width in px, public path]. */
export type Variant = [number, string];

export type HostelImageData = {
  width: number;
  height: number;
  /** Dominant colour, shown while the blur placeholder decodes. */
  color: string;
  /** Tiny inline WebP shown blurred until the real image has loaded. */
  blur: string;
  kind: "photo" | "illustration";
  avif: Variant[];
  webp: Variant[];
  jpg: Variant[];
};

const IMAGES = manifest as unknown as Record<string, HostelImageData>;

/** Looks up a hostel's generated image set (see scripts/build-hostel-images.mjs). */
export function hostelImage(key: string | null | undefined): HostelImageData | null {
  return key ? IMAGES[key] ?? null : null;
}

export function srcSet(variants: Variant[]): string {
  return variants.map(([w, path]) => `${withBasePath(path)} ${w}w`).join(", ");
}
