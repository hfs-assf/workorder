import { router } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

import { AppHeader } from "@/components/navigation";
import {
  AppButton,
  AppText,
  Avatar,
  Card,
  CardDivider,
  ListItem,
  Option,
  Row,
  Screen,
  SegmentedControl,
  Stack,
  Switch,
} from "@/components/ui";
import { Can, signOut, useCurrentUser, userSummary } from "@/features/auth";
import { setThemeMode, ThemeMode, useThemeMode } from "@/store/theme-mode";

const THEME_OPTIONS: Option<ThemeMode>[] = [
  { value: "light", label: "Light", icon: "sunny-outline" },
  { value: "dark", label: "Dark", icon: "moon-outline" },
  { value: "system", label: "System", icon: "phone-portrait-outline" },
];

export default function SettingsScreen() {
  const [push, setPush] = useState(true);
  const [offline, setOffline] = useState(false);
  const themeMode = useThemeMode();
  const user = useCurrentUser();
  const [signingOut, setSigningOut] = useState(false);

  // Ask first: logging out by accident means typing the password again
  const confirmLogOut = () =>
    Alert.alert(
      "Log out?",
      "You will need your Workday ID and password to log in again.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log out",
          style: "destructive",
          onPress: async () => {
            setSigningOut(true);
            await signOut(); // the guard in _layout.tsx then shows the login screen
          },
        },
      ],
    );

  return (
    <Screen
      scroll
      tabBar
      header={<AppHeader title="Settings" subtitle="Account & preferences" />}
    >
      <Stack gap="lg">
        {user ? (
          <Card>
            <Row gap="md">
              <Avatar
                name={user.name}
                uri={user.avatarUri}
                size="lg"
                status="online"
              />
              <Stack gap="xs" flex>
                <AppText variant="heading">{user.name}</AppText>
                <AppText variant="caption" color="textMuted">
                  {userSummary(user)}
                </AppText>
                <AppText variant="caption" color="textMuted">
                  Workday ID {user.workdayId}
                </AppText>
              </Stack>
            </Row>
          </Card>
        ) : null}

        <Card>
          <AppText variant="label" color="textMuted">
            APPEARANCE
          </AppText>
          <SegmentedControl<ThemeMode>
            options={THEME_OPTIONS}
            value={themeMode}
            onChange={setThemeMode}
          />
          <AppText variant="caption" color="textMuted">
            System follows your phone's light/dark setting.
          </AppText>
        </Card>

        <Card>
          <AppText variant="label" color="textMuted">
            NOTIFICATIONS
          </AppText>
          <Switch
            label="Push notifications"
            description="When a work order is assigned to you"
            value={push}
            onChange={setPush}
          />
          <CardDivider />
          <Switch
            label="Offline mode"
            description="Save changes on the phone, sync later"
            value={offline}
            onChange={setOffline}
          />
        </Card>

        {/* Admins and system admins only */}
        <Can permission="reports.view">
          <Card>
            <AppText variant="label" color="textMuted">
              ADMINISTRATION
            </AppText>
            <ListItem
              icon="shield-checkmark-outline"
              title="Admin tools"
              description="Assign work, reports, users"
              onPress={() => router.push("/admin")}
            />
          </Card>
        </Can>

        {/* Only in development builds; never shown to real users */}
        {__DEV__ ? (
          <Card>
            <AppText variant="label" color="textMuted">
              DEVELOPER
            </AppText>
            <AppButton
              title="Open UI Kit"
              icon="color-palette-outline"
              variant="secondary"
              onPress={() => router.push("/playground")}
            />
          </Card>
        ) : null}

        <AppButton
          title="Log out"
          icon="log-out-outline"
          variant="outline"
          loading={signingOut}
          onPress={confirmLogOut}
        />
      </Stack>
    </Screen>
  );
}
