import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hostels } from "@/data/hostels";
import { hostelImage, srcSet } from "./hostelImages";

const PUBLIC = join(__dirname, "..", "..", "public");

describe("hostel images", () => {
  it.each(hostels.map((h) => [h.id, h.image]))("%s has a generated background", (_id, key) => {
    const img = hostelImage(key);
    expect(img).not.toBeNull();
    expect(img!.avif.length).toBeGreaterThan(0);
    expect(img!.webp.length).toBe(img!.avif.length);
    expect(img!.jpg.length).toBeGreaterThan(0);
    for (const [w, path] of [...img!.avif, ...img!.webp, ...img!.jpg]) {
      expect(w).toBeLessThanOrEqual(1600);
      const file = join(PUBLIC, path);
      expect(existsSync(file), path).toBe(true);
      expect(statSync(file).size).toBeLessThan(450 * 1024);
    }
  });

  it("builds a width-described srcset", () => {
    expect(srcSet([[320, "/hostels/a-320.avif"], [640, "/hostels/a-640.avif"]])).toMatch(
      /\/hostels\/a-320\.avif 320w, .*\/hostels\/a-640\.avif 640w$/
    );
  });
});
