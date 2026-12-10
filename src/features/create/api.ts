/**
 * Every server call for the create flow: area lists and form submits.
 * Mock mode (no API URL): uses mock-data.ts and prints what would be sent.
 */
import type { Option } from "@/components/ui";
import { FACILITIES, Facility, FACILITY_META } from "@/features/shared";
import { api, fakeDelay, upload, USE_MOCK } from "@/lib/api";
import { PickedImage } from "@/utils/image-picker";

import { EstimationKind } from "./forms";
import { AREAS } from "./mock-data";

// ── Areas ──────────────────────────────────────────────────────────────────

// Areas rarely change, so each list is kept after the first load
const areaCache: Partial<Record<Facility, Option<string>[]>> = {};

async function fetchFacilityAreas(
  facility: Facility,
): Promise<Option<string>[]> {
  const cached = areaCache[facility];
  if (cached) return cached;

  let names: string[];
  if (USE_MOCK) {
    await fakeDelay(400);
    names = AREAS[facility];
  } else {
    names = await api<string[]>(`/areas?facility=${facility}`);
  }

  const options = names.map((name) => ({
    value: name,
    label: name,
    icon: FACILITY_META[facility].icon,
  }));
  areaCache[facility] = options;
  return options;
}

/** Area options ready for <Select>. 'all' = every facility, in FACILITIES order */
export async function fetchAreas(
  facility: Facility | "all",
): Promise<Option<string>[]> {
  if (facility !== "all") return fetchFacilityAreas(facility);
  const lists = await Promise.all(FACILITIES.map(fetchFacilityAreas));
  return lists.flat();
}

// ── Small helpers ──────────────────────────────────────────────────────────

/**
 * A date as "2026-11-27", using the phone's local day.
 * (toISOString() would convert to UTC first: midnight in Jakarta becomes the PREVIOUS day.)
 */
export function toDateOnly(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Guess the file type from the name, so the server knows what it receives */
function mimeType(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "png") return "image/png";
  if (ext === "heic") return "image/heic";
  if (ext === "webp") return "image/webp";
  return "image/jpeg";
}

/**
 * A picked photo in the shape React Native's FormData expects for a file.
 * (On the web, FormData wants a Blob; in React Native it's { uri, name, type }. The cast keeps TypeScript happy.)
 */
function asFile(image: PickedImage) {
  return {
    uri: image.uri,
    name: image.name,
    type: mimeType(image.name),
  } as unknown as Blob;
}

/** Mock mode: print the form fields so you can see what would be sent */
function logForm(
  title: string,
  fields: Record<string, unknown>,
  photoCount: number,
) {
  console.log(`[mock] ${title}`, fields, `+ ${photoCount} photo(s)`);
}

// ── Estimation ─────────────────────────────────────────────────────────────

export type EstimationInput = {
  kind: EstimationKind;
  requester: string;
  workdayId: string;
  checkIn: Date;
  checkOut: Date;
  area: string;
  reference: string;
  remarks: string;
  /** One group per label, e.g. { label: 'Kitchen wall', images: [...] } */
  photos: { label: string; images: PickedImage[] }[];
};

/** Send an estimation with its photos. Throws if it fails, so the form can show an error. */
export async function submitEstimation(input: EstimationInput) {
  const fields = {
    kind: input.kind,
    requester: input.requester.trim(),
    workdayId: input.workdayId.trim(),
    checkIn: toDateOnly(input.checkIn),
    checkOut: toDateOnly(input.checkOut),
    area: input.area,
    reference: input.reference.trim(),
    remarks: input.remarks.trim(),
  };

  // Flatten the photo groups: one file + one label per photo, in the same order
  const photos = input.photos.flatMap((group, groupIndex) =>
    group.images.map((image) => ({
      image,
      label: group.label.trim() || `Photo ${groupIndex + 1}`,
    })),
  );

  if (USE_MOCK) {
    await fakeDelay(1200);
    logForm("POST /estimations", fields, photos.length);
    return;
  }

  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.append(key, value));
  photos.forEach(({ image, label }) => {
    form.append("photos", asFile(image));
    form.append("photoLabels", label);
  });

  await upload("/estimations", form);
}

// ── Maintenance ────────────────────────────────────────────────────────────

export type MaintenanceInput = {
  workdayId: string;
  name: string;
  phone: string;
  area: string;
  /** value from UNIT_CATEGORIES, e.g. "air-conditioner" */
  category: string;
  /** value from CHECKING_LOCATIONS, e.g. "main-bedroom" */
  location: string;
  remarks: string;
  photos: PickedImage[];
};

/** Send a maintenance request with its photos. Throws if it fails, so the form can show an error. */
export async function submitMaintenance(input: MaintenanceInput) {
  const fields = {
    workdayId: input.workdayId.trim(),
    name: input.name.trim(),
    phone: input.phone.replace(/[\s-]/g, ""), // "0812 3456-7890" → "081234567890"
    area: input.area,
    category: input.category,
    location: input.location,
    remarks: input.remarks.trim(),
  };

  if (USE_MOCK) {
    await fakeDelay(1200);
    logForm("POST /maintenance-requests", fields, input.photos.length);
    return;
  }

  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.append(key, value));
  input.photos.forEach((image) => form.append("photos", asFile(image)));

  await upload("/maintenance-requests", form);
}
