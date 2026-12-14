import type { HostelMenuData } from "@/lib/types";

export type HostelEntry = {
  id: string;
  name: string;
  menuId?: string | null;
  officialPdf?: string | null;
  /** Key into src/data/hostels/images.json (built by `npm run images`). */
  image?: string | null;
};

export declare const menus: Record<string, HostelMenuData>;
export declare const hostels: HostelEntry[];
export declare function validateMenuData(id: string, data: HostelMenuData | null | undefined): HostelMenuData | null;
export declare function getMenuForHostel(
  hostelOrId: string | HostelEntry,
  menuMap?: Record<string, HostelMenuData | undefined>,
  hostelList?: HostelEntry[]
): HostelMenuData | null;
export declare function hasMenuData(id: string): boolean;
