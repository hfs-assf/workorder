import type { BadgeTone } from "@/components/ui";

export type Priority = "low" | "medium" | "high" | "urgent";

/** rank: 0 = most urgent, so sorting by rank puts urgent work first */
export const PRIORITY_META: Record<
  Priority,
  { label: string; tone: BadgeTone; rank: number }
> = {
  urgent: { label: "Urgent", tone: "danger", rank: 0 },
  high: { label: "High", tone: "warning", rank: 1 },
  medium: { label: "Medium", tone: "primary", rank: 2 },
  low: { label: "Low", tone: "neutral", rank: 3 },
};

/** Sort helper, most urgent first: list.sort(byPriority) */
export const byPriority = (
  a: { priority: Priority },
  b: { priority: Priority },
) => PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank;
