import { useEffect, useMemo, useState } from "react";

import { AppHeader } from "@/components/navigation";
import {
  ChipGroup,
  Screen,
  SkeletonCard,
  Stack,
  StateView,
  toast,
} from "@/components/ui";
import {
  OrderStatus,
  PRIORITY_META,
  STATUS_META,
  WORK_ORDERS,
  WorkOrder,
  WorkOrderCard,
} from "@/features/orders";
import { api, fakeDelay, USE_MOCK } from "@/lib/api";

type Filter = "all" | OrderStatus;

/** Active work first, most urgent at the top; finished work last. */
const STATUS_RANK: Record<OrderStatus, number> = {
  "in-progress": 0,
  open: 1,
  "on-hold": 2,
  done: 3,
};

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

export default function OrdersScreen() {
  const [filter, setFilter] = useState<Filter>("all");

  // ── Data: loaded once when the screen opens ──────────────────────────────
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    setFailed(false);
    try {
      if (USE_MOCK) {
        await fakeDelay();
        setOrders(WORK_ORDERS);
      } else {
        const list = await api<WorkOrderJson[]>("/work-orders");
        setOrders(list.map(toWorkOrder));
      }
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // ── Filtering + sorting (same as before, but reads `orders`) ─────────────
  const items = useMemo(
    () =>
      orders
        .filter((o) => filter === "all" || o.status === filter)
        .sort(
          (a, b) =>
            STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
            PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank ||
            a.dueAt.getTime() - b.dueAt.getTime(),
        ),
    [orders, filter],
  );

  const count = (s: OrderStatus) => orders.filter((o) => o.status === s).length;
  const active = orders.length - count("done");

  // ── What to show: loading → error → list ─────────────────────────────────
  let content: React.ReactNode;

  if (loading) {
    content = (
      <>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </>
    );
  } else if (failed) {
    content = (
      <StateView
        type="error"
        title="Couldn't load work orders"
        message="Check your connection and try again."
        onRetry={loadOrders}
      />
    );
  } else {
    content = (
      <>
        <ChipGroup<Filter>
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All", count: orders.length },
            ...(
              ["in-progress", "open", "on-hold", "done"] as OrderStatus[]
            ).map((s) => ({
              value: s,
              label: STATUS_META[s].label,
              count: count(s),
            })),
          ]}
        />

        {items.length === 0 ? (
          <StateView
            type="empty"
            icon="clipboard-outline"
            title="Nothing here"
            message="No work orders with this status."
          />
        ) : (
          items.map((wo) => (
            <WorkOrderCard
              key={wo.id}
              item={wo}
              onOpen={() =>
                toast.info(`Open ${wo.id}`, {
                  message: "Detail screen comes in Step 5.",
                })
              }
            />
          ))
        )}
      </>
    );
  }

  return (
    <Screen
      scroll
      tabBar
      header={
        <AppHeader
          title="Work Orders"
          subtitle={
            loading ? "Loading…" : `${active} active · ${orders.length} total`
          }
        />
      }
    >
      <Stack gap="md">{content}</Stack>
    </Screen>
  );
}
