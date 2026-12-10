/**
 * Every server call for Home: pending acknowledgements and outstanding applications.
 * Mock mode (no API URL): uses mock-data.ts.
 */
import { api, fakeDelay, USE_MOCK } from "@/lib/api";

import { APPLICATIONS, PENDING_ACKS } from "./mock-data";
import { Application, PendingAck } from "./types";

// The server sends dates as text; turn them back into Date objects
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

/** New work assigned to me that I haven't acknowledged yet */
export async function fetchPendingAcks(): Promise<PendingAck[]> {
  if (USE_MOCK) {
    await fakeDelay();
    return PENDING_ACKS;
  }
  const list = await api<PendingAckJson[]>("/acknowledgements/pending");
  return list.map(toPendingAck);
}

/** Things I submitted that are still waiting for approval */
export async function fetchApplications(): Promise<Application[]> {
  if (USE_MOCK) {
    await fakeDelay();
    return APPLICATIONS;
  }
  const list = await api<ApplicationJson[]>("/applications");
  return list.map(toApplication);
}

export async function acknowledgeAssignment(id: string): Promise<void> {
  if (USE_MOCK) return fakeDelay(300);
  await api(`/acknowledgements/${id}`, { method: "POST" });
}

/** Undo an acknowledge (the Undo button on the toast) */
export async function undoAcknowledge(id: string): Promise<void> {
  if (USE_MOCK) return fakeDelay(300);
  await api(`/acknowledgements/${id}`, { method: "DELETE" });
}
