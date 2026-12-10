import {
  AppText,
  Avatar,
  Badge,
  Card,
  CardDivider,
  Icon,
  Row,
  Spacer,
  Stack,
} from "@/components/ui";
import { daysFromToday, formatRelative } from "@/utils/date";

import { FACILITY_META, PRIORITY_META } from "@/features/shared";

import { STATUS_META, WorkOrder } from "./types";

type Props = { item: WorkOrder; onOpen: () => void };

/** One work order in the list: id + status · title · where · who + when. */
export function WorkOrderCard({ item, onOpen }: Props) {
  const status = STATUS_META[item.status];
  const priority = PRIORITY_META[item.priority];
  const done = item.status === "done";

  const dueIn = daysFromToday(item.dueAt);
  const overdue = !done && dueIn < 0;
  const dueColor = overdue
    ? "danger"
    : !done && dueIn === 0
      ? "warning"
      : "textMuted";
  const dueText = overdue
    ? "Overdue"
    : `Due ${formatRelative(item.dueAt).toLowerCase()}`;

  return (
    <Card onPress={onOpen}>
      {/* 1. Id + status (+ priority when it matters) */}
      <Row>
        <AppText variant="label" color="textMuted">
          {item.id}
        </AppText>
        <Spacer />
        {!done && (item.priority === "urgent" || item.priority === "high") ? (
          <Badge label={priority.label} tone={priority.tone} size="sm" />
        ) : null}
        <Badge label={status.label} tone={status.tone} dot />
      </Row>

      {/* 2. What */}
      <Stack gap="xs">
        <AppText variant="heading" numberOfLines={2}>
          {item.title}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {item.category}
        </AppText>
      </Stack>

      {/* 3. Where */}
      <Row gap="xs">
        <Icon
          name={FACILITY_META[item.facility].icon}
          size={14}
          color="textMuted"
        />
        <AppText
          variant="caption"
          color="textMuted"
          numberOfLines={1}
          style={{ flexShrink: 1 }}
        >
          {item.area} · {item.room}
        </AppText>
      </Row>

      <CardDivider />

      {/* 4. Who + when */}
      <Row>
        {item.assignee ? (
          <>
            <Avatar name={item.assignee} size="xs" />
            <AppText variant="caption" color="textMuted">
              {item.assignee}
            </AppText>
          </>
        ) : (
          <>
            <Icon name="person-add-outline" size={14} color="warning" />
            <AppText variant="caption" color="warning">
              Not assigned
            </AppText>
          </>
        )}
        <Spacer />
        {item.photos > 0 ? (
          <Row gap="xs">
            <Icon name="image-outline" size={14} color="textMuted" />
            <AppText variant="caption" color="textMuted">
              {item.photos}
            </AppText>
          </Row>
        ) : null}
        <Icon
          name={done ? "checkmark-done-outline" : "calendar-outline"}
          size={14}
          color={dueColor}
        />
        <AppText variant="caption" color={dueColor}>
          {dueText}
        </AppText>
      </Row>
    </Card>
  );
}
