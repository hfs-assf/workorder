import {
  AppButton,
  AppInput,
  AppText,
  Row,
  Screen,
  Stack,
} from "@/components/ui";
import { brand } from "@/constants/brand";
import {
  forgetLastUser,
  LoginIllustration,
  signIn,
  useAuthStatus,
  useLastUser,
} from "@/features/auth";
import { useForm } from "@/hooks/use-form";
import { makeStyles, useTheme } from "@/hooks/use-theme";
import { USE_MOCK } from "@/lib/api";
import { alpha } from "@/utils/color";
import { getGreeting } from "@/utils/date";
import { required } from "@/utils/form";
import Constants from "expo-constants";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

/** Illustration height ÷ width (its viewBox is 320 × 220) */
const ART_RATIO = 220 / 320;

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
  const authStatus = useAuthStatus();
  const lastUser = useLastUser();
  const firstName = lastUser?.name.split(" ")[0];

  // The illustration takes whatever height is left, so the page always fits without scrolling.
  // When the keyboard opens, the screen gets shorter → this space shrinks → the picture shrinks or hides.
  const [artSpace, setArtSpace] = useState(0);
  const artWidth = Math.min(300, artSpace / ART_RATIO);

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

  // ── All hooks are above this line ──────────────────────────────────────

  // Signed in → go to the app (a safety net next to the guard in _layout.tsx)
  if (authStatus === "signed-in") return <Redirect href="/" />;

  return (
    // No scroll: everything fits on one screen, using flexbox only
    <Screen padded={false} edges={["top"]}>
      <View
        style={[styles.page, { paddingBottom: insets.bottom + t.spacing.lg }]}
      >
        {/* Soft wave behind the lower half, in the brand color */}
        <Svg
          style={styles.wave}
          viewBox="0 0 400 300"
          preserveAspectRatio="none"
          pointerEvents="none"
        >
          <Path
            d="M0 70 C 120 10, 250 120, 400 40 L400 300 L0 300 Z"
            fill={alpha(t.colors.primary, t.dark ? 0.12 : 0.08)}
          />
          <Path
            d="M0 110 C 140 50, 260 150, 400 90 L400 300 L0 300 Z"
            fill={alpha(t.colors.primary, t.dark ? 0.16 : 0.12)}
          />
        </Svg>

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

        {/* Fills the space between the title and the form; hidden when there's too little room */}
        <View
          style={styles.art}
          onLayout={(e) => setArtSpace(e.nativeEvent.layout.height)}
        >
          {artWidth > 120 ? <LoginIllustration width={artWidth} /> : null}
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
    gap: t.spacing.lg,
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
  // flex: 1 → gets all the height left over; minHeight: 0 → allowed to shrink to nothing
  art: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
  },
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
