/** Sample data for mock mode. Only api.ts may import this file. */
import type { Facility } from "@/features/shared";

export const AREAS: Record<Facility, string[]> = {
  house: [
    "TS 1-Type FM-Blok GG-21",
    "TS 1-Type FM-Blok GG-22",
    "TS 2-Type FM-Blok GG-24",
    "TS 2-Type FM-Blok GG-25",
    "TS 2-Type FM-Blok GG-26",
    "TS 3-Type FS-Blok HH-10",
    "TS 3-Type FS-Blok HH-11",
    "TS 4-Type FS-Blok JJ-03",
  ],
  mess: [
    "Mess C1",
    "Mess C2",
    "Mess C3",
    "Mess C4",
    "Mess C5",
    "Mess C6",
    "Mess C7",
    "Mess C8",
  ],
};
