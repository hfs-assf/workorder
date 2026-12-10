import type { IconName } from "@/components/ui";

/** The kind of building a job is in. Add a new kind here and TypeScript lists every place that needs it. */
export type Facility = "house" | "mess";

export const FACILITY_META: Record<
  Facility,
  { label: string; icon: IconName }
> = {
  house: { label: "House", icon: "home-outline" },
  mess: { label: "Mess", icon: "restaurant-outline" },
};

/** Every facility, in display order (for filter chips, pickers…) */
export const FACILITIES = Object.keys(FACILITY_META) as Facility[];
