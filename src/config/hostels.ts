/**
 * ─────────────────────────────────────────────────────────────
 *  HOSTEL CONFIG: edit names here.
 *  Menu data is wired up in src/data/hostels/index.js by `id`.
 * ─────────────────────────────────────────────────────────────
 */
export type HostelConfig = {
  id: string;
  name: string;
  /** Optional short code shown under the name, e.g. "BH1". */
  shortName?: string;
};

export const HOSTELS: HostelConfig[] = [
  { id: "h1", name: "Hostel 1", shortName: "H1" },
  { id: "h2", name: "Hostel 2", shortName: "H2" },
  { id: "h3", name: "Hostel 3", shortName: "H3" },
  { id: "h4", name: "Hostel 4", shortName: "H4" },
  { id: "h5", name: "Hostel 5", shortName: "H5" },
  { id: "h6", name: "Hostel 6", shortName: "H6" },
  { id: "h7", name: "Hostel 7", shortName: "H7" },
  { id: "h8", name: "Hostel 8", shortName: "H8" },
  { id: "h9", name: "Hostel 9", shortName: "H9" },
  { id: "h10", name: "Hostel 10", shortName: "H10" },
];

export const SITE = {
  title: "ThaLiPU",
  tagline: "Your LPU hostel menu, every meal.",
  institution: "LPU Hostels",
};
