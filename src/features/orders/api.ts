/**
 * Work order data: from mock-data.ts while USE_MOCK is true, from the server when an API URL is set.
 * Screens call these functions and never need to know which one it is.
 */
import { api, fakeDelay, USE_MOCK } from "@/lib/api";

import { WORK_ORDERS } from "./mock-data";
import { WorkOrder } from "./types";

/** What the server sends: the same fields, but dates arrive as text ("2026-11-27T08:00:00Z") */
type WorkOrderJson = Omit<WorkOrder, "createdAt" | "dueAt"> & {
  createdAt: string;
  dueAt: string;
};

/** Turn the text dates back into real Date objects, so sorting and "due in 2 days" keep working */
const toWorkOrder = (o: WorkOrderJson): WorkOrder => ({
  ...o,
  createdAt: new Date(o.createdAt),
  dueAt: new Date(o.dueAt),
});

/** All work orders visible to the current user */
export async function fetchWorkOrders(): Promise<WorkOrder[]> {
  if (USE_MOCK) {
    await fakeDelay();
    return WORK_ORDERS;
  }
  const list = await api<WorkOrderJson[]>("/work-orders");
  return list.map(toWorkOrder);
}
