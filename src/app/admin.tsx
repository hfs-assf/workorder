import { AppHeader } from "@/components/navigation";
import { AppText, Card, ListItem, Screen, Stack, toast } from "@/components/ui";
import { Can, ROLE_LABEL, useCurrentUser } from "@/features/auth";
import { router } from "expo-router";

const notBuilt = (what: string) =>
  toast.info(what, { message: "This screen is not built yet." });

/** Tools for admins. The route itself is protected in _layout.tsx; each tool checks its own permission. */
export default function AdminScreen() {
  const user = useCurrentUser();

  return (
    <Screen
      scroll
      header={
        <AppHeader
          title="Administration"
          subtitle={user ? `Signed in as ${ROLE_LABEL[user.role]}` : undefined}
          onBack={() => router.back()}
        />
      }
    >
      <Stack gap="lg">
        <Card>
          <AppText variant="label" color="textMuted">
            WORK ORDERS
          </AppText>
          <Can permission="work-orders.assign">
            <ListItem
              icon="people-outline"
              title="Assign technicians"
              description="Work orders waiting for someone"
              onPress={() => notBuilt("Assign technicians")}
            />
          </Can>
          <Can permission="reports.view">
            <ListItem
              icon="bar-chart-outline"
              iconColor="success"
              title="Reports"
              description="Open, overdue and finished work by area"
              onPress={() => notBuilt("Reports")}
            />
          </Can>
        </Card>

        <Can permission="users.manage">
          <Card>
            <AppText variant="label" color="textMuted">
              SYSTEM
            </AppText>
            <ListItem
              icon="person-add-outline"
              iconColor="warning"
              title="Users"
              description="Add people, change roles, reset passwords"
              onPress={() => notBuilt("Users")}
            />
            <Can permission="areas.manage">
              <ListItem
                icon="business-outline"
                iconColor="warning"
                title="Areas"
                description="Houses and messes people can choose"
                onPress={() => notBuilt("Areas")}
              />
            </Can>
          </Card>
        </Can>
      </Stack>
    </Screen>
  );
}
