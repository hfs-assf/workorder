/**
 * Home data shared by three screens (Home, Pending, Applications), so acknowledging
 * on Pending updates the count on Home right away. Server calls live in api.ts.
 */
import { useSyncExternalStore } from "react";

import {
  acknowledgeAssignment,
  fetchApplications,
  fetchPendingAcks,
  undoAcknowledge,
} from "./api";
import { Application, PendingAck } from "./types";

export type LoadStatus = "loading" | "ready" | "error";

let status: LoadStatus = "loading";
let pending: PendingAck[] = [];
let applications: Application[] = [];
let pendingOrder: string[] = []; // so Undo can put an item back in its original place

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Load both lists (when Home opens, and from Retry) */
export async function loadHome() {
  status = "loading";
  emit();
  try {
    [pending, applications] = await Promise.all([
      fetchPendingAcks(),
      fetchApplications(),
    ]);
    pendingOrder = pending.map((p) => p.id);
    status = "ready";
  } catch (error) {
    console.log("[home] load failed:", error);
    status = "error";
  }
  emit();
}

/**
 * Remove the item right away (feels instant), then tell the server.
 * If the server refuses, the item comes back and onError runs.
 * Returns the item so the screen can offer Undo.
 */
export function acknowledge(id: string, onError?: () => void) {
  const item = pending.find((p) => p.id === id);
  if (!item) return undefined;

  pending = pending.filter((p) => p.id !== id);
  emit();

  acknowledgeAssignment(id).catch(() => {
    putBack(item);
    onError?.();
  });
  return item;
}

/** Undo an acknowledge */
export function restorePending(item: PendingAck) {
  putBack(item);
  undoAcknowledge(item.id).catch(() => {});
}

function putBack(item: PendingAck) {
  if (pending.some((p) => p.id === item.id)) return;
  pending = [...pending, item].sort(
    (a, b) => pendingOrder.indexOf(a.id) - pendingOrder.indexOf(b.id),
  );
  emit();
}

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

/** Forget the lists (on sign-out), so the next user never sees them */
export function resetHome() {
  status = "loading";
  pending = [];
  applications = [];
  pendingOrder = [];
  emit();
}
