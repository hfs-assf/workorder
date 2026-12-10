import { router } from "expo-router";
import { useEffect } from "react";

import { AppHeader } from "@/components/navigation";
import {
  AppText,
  Screen,
  SkeletonCard,
  Stack,
  StateView,
} from "@/components/ui";
import { useCurrentUser } from "@/features/auth";
import {
  applicationsDetail,
  loadHome,
  pendingDetail,
  SummaryCard,
  useApplications,
  useHomeStatus,
  usePendingAcks,
} from "@/features/home";

export default function HomeScreen() {
  const pending = usePendingAcks();
  const applications = useApplications();
  const status = useHomeStatus();
  const user = useCurrentUser();

  // Load once when Home opens
  useEffect(() => {
    loadHome();
  }, []);

  return (
    <Screen
      scroll
      tabBar
      header={
        <AppHeader
          name={user?.name ?? "Guest"}
          avatarUri={user?.avatarUri}
          notificationCount={pending.length}
          onPressNotifications={() => router.push("/pending")}
          onPressAvatar={() => router.navigate("/settings")}
        />
      }
    >
      <Stack gap="md">
        <AppText variant="label" color="textMuted">
          NEEDS YOUR ATTENTION
        </AppText>

        {status === "loading" && (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        )}

        {status === "error" && (
          <StateView
            type="error"
            title="Couldn't load your tasks"
            message="Check your connection and try again."
            onRetry={loadHome}
          />
        )}

        {status === "ready" && (
          <>
            <SummaryCard
              icon={
                pending.length
                  ? "alert-circle-outline"
                  : "checkmark-circle-outline"
              }
              color={pending.length ? "warning" : "success"}
              count={pending.length}
              title="To acknowledge"
              detail={pendingDetail(pending)}
              onPress={() => router.push("/pending")}
            />

            <SummaryCard
              icon="document-text-outline"
              color="primary"
              count={applications.length}
              title="Outstanding applications"
              detail={applicationsDetail(applications)}
              onPress={() => router.push("/applications")}
            />

            <AppText variant="caption" color="textMuted" align="center">
              Tap a card to see the list.
            </AppText>
          </>
        )}
      </Stack>
    </Screen>
  );
}
