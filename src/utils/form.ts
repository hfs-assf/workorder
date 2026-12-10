/**
 * Small helpers for forms (pure functions, no React).
 */

/** Error message when a value is empty: '', '   ', null, undefined, or an empty list */
export function required(value: unknown, message: string): string | undefined {
  if (value == null) return message;
  if (typeof value === "string" && value.trim() === "") return message;
  if (Array.isArray(value) && value.length === 0) return message;
  return undefined;
}

/** Hint under a pre-filled field, so users know where the value came from */
export function fromProfile(
  value: unknown,
  original: unknown,
): string | undefined {
  return original != null && original !== "" && value === original
    ? "From your profile · you can change it"
    : undefined;
}
