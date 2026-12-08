/**
 * Shared Home data: the pending acknowledgements and outstanding applications.
 * Home (counts) and the two list screens read the SAME data, so acknowledging
 * on the list screen updates the count on Home immediately.
 *
 * Data comes from mock-data.ts while USE_MOCK is true, and from the server when an API URL is set.
 */
import { useSyncExternalStore } from "react";

import { api, fakeDelay, USE_MOCK } from "@/lib/api";

import { APPLICATIONS, PENDING_ACKS } from "./mock-data";
import { Application, PendingAck } from "./types";

export type LoadStatus = "loading" | "ready" | "error";

// ── The data (starts empty; loadHome() fills it) ───────────────────────────
let status: LoadStatus = "loading";
let pending: PendingAck[] = [];
let applications: Application[] = [];

/** The original order of the pending list, so Undo can put an item back in the same place */
let pendingOrder: string[] = [];

// ── Tiny subscribe/emit system (same pattern as toast and theme-mode) ──────
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

// ── What the server sends: same fields, but dates arrive as text ───────────
type PendingAckJson = Omit<PendingAck, "assignedAt" | "dueAt"> & {
  assignedAt: string;
  dueAt: string;
};
type ApplicationJson = Omit<Application, "submittedAt"> & {
  submittedAt: string;
};

const toPendingAck = (p: PendingAckJson): PendingAck => ({
  ...p,
  assignedAt: new Date(p.assignedAt),
  dueAt: new Date(p.dueAt),
});

const toApplication = (a: ApplicationJson): Application => ({
  ...a,
  submittedAt: new Date(a.submittedAt),
});

// ── Actions ────────────────────────────────────────────────────────────────

/** Load both lists. Call it when Home opens, and again from a Retry button. */
export async function loadHome() {
  status = "loading";
  emit();

  try {
    if (USE_MOCK) {
      await fakeDelay();
      pending = PENDING_ACKS;
      applications = APPLICATIONS;
    } else {
      // Both requests run at the same time, not one after the other
      const [pendingJson, applicationsJson] = await Promise.all([
        api<PendingAckJson[]>("/acknowledgements/pending"),
        api<ApplicationJson[]>("/applications"),
      ]);
      pending = pendingJson.map(toPendingAck);
      applications = applicationsJson.map(toApplication);
    }
    pendingOrder = pending.map((p) => p.id);
    status = "ready";
  } catch {
    status = "error";
  }
  emit();
}

/**
 * Acknowledge an assignment.
 * The item disappears right away (feels instant), then we tell the server.
 * If the server says no, the item comes back and the user sees an error.
 * Returns the item so the screen can offer Undo.
 */
export function acknowledge(id: string, onError?: () => void) {
  const item = pending.find((p) => p.id === id);
  if (!item) return undefined;

  pending = pending.filter((p) => p.id !== id);
  emit();

  if (!USE_MOCK) {
    api(`/acknowledgements/${id}`, { method: "POST" }).catch(() => {
      putBack(item);
      onError?.();
    });
  }

  return item;
}

/** Undo an acknowledge: put the item back, and tell the server to cancel it. */
export function restorePending(item: PendingAck) {
  putBack(item);
  if (!USE_MOCK) {
    api(`/acknowledgements/${item.id}`, { method: "DELETE" }).catch(() => {});
  }
}

/** Put an item back into the list, in its original position */
function putBack(item: PendingAck) {
  if (pending.some((p) => p.id === item.id)) return; // already there
  pending = [...pending, item].sort(
    (a, b) => pendingOrder.indexOf(a.id) - pendingOrder.indexOf(b.id),
  );
  emit();
}

// ── Hooks for screens ──────────────────────────────────────────────────────
export const useHomeStatus = () =>
  useSyncExternalStore(
    subscribe,
    () => status,
    () => status,
  );
export const usePendingAcks = () =>
  useSyncExternalStore(
    subscribe,
    () => pending,
    () => pending,
  );
export const useApplications = () =>
  useSyncExternalStore(
    subscribe,
    () => applications,
    () => applications,
  );
