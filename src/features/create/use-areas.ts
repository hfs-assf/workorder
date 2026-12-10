import type { Facility } from "@/features/shared";
import { useLoad } from "@/hooks/use-load";

import { fetchAreas } from "./api";

/** Area options for a form's <Select>. `loading` is true until the list has arrived. */
export function useAreas(facility: Facility | "all") {
  const { data: areas = [], loading } = useLoad(
    () => fetchAreas(facility),
    [facility],
  );
  return { areas, loading };
}
