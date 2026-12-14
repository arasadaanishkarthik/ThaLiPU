import { hostels, type HostelEntry } from "@/data/hostels";

export type HostelConfig = HostelEntry;

/** Re-exported from the single source of truth (`src/data/hostels/index.js`). */
export const HOSTELS: HostelConfig[] = hostels;

export const SITE = {
  title: "ThaLiPU",
  tagline: "Your LPU hostel menu, every meal.",
  institution: "LPU Hostels",
  author: {
    name: "Anish Karthik",
    initials: "AK",
    linkedin: "https://www.linkedin.com/in/arasadaanishkarthik/",
  },
};
