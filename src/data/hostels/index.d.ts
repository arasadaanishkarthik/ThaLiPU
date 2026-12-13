import type { HostelMenuData } from "@/lib/types";
export declare function hasMenuData(id: string): boolean;
export declare const HOSTELS_WITH_DATA: string[];
export declare function loadHostelData(id: string): Promise<HostelMenuData | null>;
