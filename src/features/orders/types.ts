import type { BadgeTone, IconName } from "@/components/ui";

export type OrderStatus = "open" | "in-progress" | "on-hold" | "done";
export type Priority = "low" | "medium" | "high" | "urgent";
export type Facility = "house" | "mess";

/** A maintenance work order for a house or mess unit */
export type WorkOrder = {
  id: string; // WO-1045
  title: string; // what's wrong, in plain words
  category: string; // Unit category: "Air Conditioner", "Water Heater"…
  facility: Facility;
  area: string; // "TS 2-Type FM-Blok GG-25", "Mess C6"
  room: string; // Unit checking location: "Main Bedroom", "Kitchen"…
  status: OrderStatus;
  priority: Priority;
  assignee: string | null; // technician, or null if nobody yet
  reportedBy: string;
  createdAt: Date;
  dueAt: Date;
  photos: number; // how many photos are attached
};

export const STATUS_META: Record<
  OrderStatus,
  { label: string; tone: BadgeTone }
> = {
  open: { label: "Open", tone: "primary" },
  "in-progress": { label: "In progress", tone: "warning" },
  "on-hold": { label: "On hold", tone: "neutral" },
  done: { label: "Done", tone: "success" },
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; tone: BadgeTone; rank: number }
> = {
  urgent: { label: "Urgent", tone: "danger", rank: 0 },
  high: { label: "High", tone: "warning", rank: 1 },
  medium: { label: "Medium", tone: "primary", rank: 2 },
  low: { label: "Low", tone: "neutral", rank: 3 },
};

export const FACILITY_ICON: Record<Facility, IconName> = {
  house: "home-outline",
  mess: "restaurant-outline",
};
