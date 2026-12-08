/**
 * Areas users can pick in forms.
 * Comes from mock lists while USE_MOCK is true, and from the server when an API URL is set.
 *
 *   const { areas, loading } = useAreas('house');   // house areas only
 *   const { areas, loading } = useAreas('all');     // houses first, then messes
 */
import { useEffect, useState } from "react";

import type { IconName, Option } from "@/components/ui";
import { api, fakeDelay, USE_MOCK } from "@/lib/api";

import { Facility } from "./forms";

// ── Mock lists (used until the API is ready) ───────────────────────────────
const HOUSE_AREAS = [
  "TS 1-Type FM-Blok GG-21",
  "TS 1-Type FM-Blok GG-22",
  "TS 2-Type FM-Blok GG-24",
  "TS 2-Type FM-Blok GG-25",
  "TS 2-Type FM-Blok GG-26",
  "TS 3-Type FS-Blok HH-10",
  "TS 3-Type FS-Blok HH-11",
  "TS 4-Type FS-Blok JJ-03",
];

const MESS_AREAS = [
  "Mess C1",
  "Mess C2",
  "Mess C3",
  "Mess C4",
  "Mess C5",
  "Mess C6",
  "Mess C7",
  "Mess C8",
];

const ICON: Record<Facility, IconName> = {
  house: "home-outline",
  mess: "restaurant-outline",
};

/** Area names → options ready for <Select options={…} /> */
const toOptions = (names: string[], facility: Facility): Option<string>[] =>
  names.map((name) => ({ value: name, label: name, icon: ICON[facility] }));

// ── Loading ────────────────────────────────────────────────────────────────

/** Areas rarely change, so keep them after the first load (opening a form again is instant) */
const cache: Partial<Record<Facility, Option<string>[]>> = {};

async function fetchAreas(facility: Facility): Promise<Option<string>[]> {
  const cached = cache[facility];
  if (cached) return cached;

  let names: string[];
  if (USE_MOCK) {
    await fakeDelay(400);
    names = facility === "house" ? HOUSE_AREAS : MESS_AREAS;
  } else {
    names = await api<string[]>(`/areas?facility=${facility}`);
  }

  const options = toOptions(names, facility);
  cache[facility] = options;
  return options;
}

/** The area options for a form. `loading` is true until the list has arrived. */
export function useAreas(facility: Facility | "all") {
  const [areas, setAreas] = useState<Option<string>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true; // ignore the result if the screen closed before it arrived

    const load =
      facility === "all"
        ? Promise.all([fetchAreas("house"), fetchAreas("mess")]).then(
            ([h, m]) => [...h, ...m],
          )
        : fetchAreas(facility);

    load
      .then((list) => active && setAreas(list))
      .catch(() => active && setAreas([]))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [facility]);

  return { areas, loading };
}
