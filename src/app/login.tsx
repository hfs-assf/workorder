import {
  AppButton,
  AppInput,
  AppText,
  Row,
  Screen,
  Stack,
  WaveBackground,
} from "@/components/ui";
import { brand } from "@/constants/brand";
import {
  forgetLastUser,
  LoginIllustration,
  signIn,
  useLastUser,
} from "@/features/auth";
import { useForm } from "@/hooks/use-form";
import { makeStyles, useTheme } from "@/hooks/use-theme";
import { USE_MOCK } from "@/lib/api";
import { getGreeting } from "@/utils/date";
import { required } from "@/utils/form";
import Constants from "expo-constants";
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Shown only in mock mode, so testers can log in as each role with one tap */
const DEMO_ACCOUNTS = [
  { workdayId: "10234567", name: "Token", role: "User" },
  { workdayId: "20000001", name: "Siti", role: "Admin" },
  { workdayId: "90000001", name: "Andi", role: "System Admin" },
];

export default function LoginScreen() {
  const t = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const lastUser = useLastUser();
  const firstName = lastUser?.name.split(" ")[0];

  const { values, set, prefill, errors, saving, submit } = useForm({
    initial: { workdayId: "", password: "" },
    validate: (v) => ({
      workdayId: required(v.workdayId, "Enter your Workday ID"),
      password: required(v.password, "Enter your password"),
    }),
    // No navigation here: once signed in, the guard in _layout.tsx switches to the app by itself
    onSubmit: (v) => signIn(v.workdayId, v.password),
    errorTitle: "Couldn't sign in",
  });

  // Coming back? Fill in your Workday ID, so only the password is left to type
  useEffect(() => {
    if (lastUser) prefill("workdayId", lastUser.workdayId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastUser]);

  const notMe = () => {
    forgetLastUser();
    set("workdayId")("");
    set("password")("");
  };

  return (
    <Screen scroll padded={false} edges={["top"]}>
      <View
        style={[styles.page, { paddingBottom: insets.bottom + t.spacing.lg }]}
      >
        <WaveBackground />

        <Stack gap="xs">
          <AppText variant="caption" color="textMuted">
            {getGreeting()}
          </AppText>
          <AppText variant="title">
            {firstName
              ? `Welcome back, ${firstName}`
              : `Welcome to ${brand.name}`}
          </AppText>
          {lastUser ? (
            <Pressable onPress={notMe} hitSlop={8} accessibilityRole="button">
              <AppText variant="caption" color="primary">
                Not {firstName}? Use another account
              </AppText>
            </Pressable>
          ) : (
            <AppText color="textMuted">
              Report repairs for your house or mess, and follow them until
              they're fixed.
            </AppText>
          )}
        </Stack>

        <View style={styles.art}>
          <LoginIllustration />
        </View>

        <Stack gap="md">
          <AppInput
            label="Workday ID"
            placeholder="e.g. 10234567"
            leftIcon="id-card-outline"
            keyboardType="number-pad"
            autoComplete="username"
            textContentType="username"
            value={values.workdayId}
            onChangeText={set("workdayId")}
            error={errors.workdayId}
          />
          <AppInput
            label="Password"
            placeholder="Your password"
            leftIcon="lock-closed-outline"
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
            value={values.password}
            onChangeText={set("password")}
            error={errors.password}
          />
          <AppButton
            title="Sign in"
            size="lg"
            loading={saving}
            onPress={submit}
          />
          <AppText variant="caption" color="textMuted" align="center">
            Forgot your password? Ask your area admin to reset it.
          </AppText>
        </Stack>

        {USE_MOCK ? (
          <View style={styles.demo}>
            <AppText variant="caption" color="textMuted">
              Demo accounts · password is "password"
            </AppText>
            <Row gap="sm" wrap>
              {DEMO_ACCOUNTS.map((a) => (
                <AppButton
                  key={a.workdayId}
                  title={`${a.name} · ${a.role}`}
                  size="sm"
                  variant="outline"
                  fullWidth={false}
                  onPress={() => {
                    set("workdayId")(a.workdayId);
                    set("password")("password");
                  }}
                />
              ))}
            </Row>
          </View>
        ) : null}

        <AppText variant="caption" color="textMuted" align="center">
          Version {Constants.expoConfig?.version ?? "1.0.0"}
        </AppText>
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  page: {
    flex: 1,
    gap: t.spacing.xl,
    paddingHorizontal: t.spacing.lg,
    paddingTop: t.spacing.xxl,
  },
  // Covers the bottom 60% of the page, edge to edge, behind everything
  wave: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    top: "40%",
  },
  art: { alignItems: "center" },
  demo: {
    gap: t.spacing.sm,
    padding: t.spacing.md,
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
}));
