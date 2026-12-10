import { useMemo, useState } from "react";

import { AppHeader } from "@/components/navigation";
import {
  ChipGroup,
  LoadView,
  Screen,
  Stack,
  StateView,
  toast,
} from "@/components/ui";
import {
  fetchWorkOrders,
  OrderStatus,
  PRIORITY_META,
  STATUS_META,
  WorkOrderCard,
} from "@/features/orders";
import { useLoad } from "@/hooks/use-load";

type Filter = "all" | OrderStatus;

/** Active work first, most urgent at the top; finished work last. */
const STATUS_RANK: Record<OrderStatus, number> = {
  "in-progress": 0,
  open: 1,
  "on-hold": 2,
  done: 3,
};

export default function OrdersScreen() {
  const [filter, setFilter] = useState<Filter>("all");
  const {
    data: orders = [],
    loading,
    failed,
    reload,
  } = useLoad(fetchWorkOrders);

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

  return (
    <Screen
      scroll
      tabBar
      header={
        <AppHeader
          title="Work Orders"
          subtitle={
            loading
              ? "Loading…"
              : failed
                ? "Not loaded"
                : `${active} active · ${orders.length} total`
          }
        />
      }
    >
      <Stack gap="md">
        <LoadView
          loading={loading}
          failed={failed}
          onRetry={reload}
          errorTitle="Couldn't load work orders"
        >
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
        </LoadView>
      </Stack>
    </Screen>
  );
}
