import { ActivityIndicator, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { makeStyles, useTheme } from "@/hooks/use-theme";

import { alpha } from "@/utils/color";
import { AppButton } from "./AppButtton";
import { AppText } from "./AppText";
import { Icon, IconName } from "./Icon";

type Props =
  | { type: "loading"; message?: string }
  | {
      type: "empty";
      title: string;
      message?: string;
      icon?: IconName;
      actionLabel?: string;
      onAction?: () => void;
    }
  | {
      type: "error";
      title?: string;
      message: string;
      onRetry?: () => void;
    };

/** Full-area feedback for loading / empty / error. Use it in every list and detail screen. */
export function StateView(props: Props) {
  const t = useTheme();
  const styles = useStyles();

  if (props.type === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={t.colors.primary} />
        {props.message ? (
          <AppText color="textMuted">{props.message}</AppText>
        ) : null}
      </View>
    );
  }

  const isError = props.type === "error";
  const icon: IconName = isError
    ? "cloud-offline-outline"
    : (props.icon ?? "file-tray-outline");
  const tint = isError ? t.colors.danger : t.colors.primary;
  const title = isError ? (props.title ?? "Something went wrong") : props.title;

  return (
    // Fades + slides up slightly when it appears
    <Animated.View entering={FadeInDown.duration(300)} style={styles.center}>
      {/* Icon in a glass circle with a colored glow */}
      <View style={[styles.iconWrap, { backgroundColor: alpha(tint, 0.12) }]}>
        <Icon name={icon} size={32} tint={tint} />
      </View>

      <View style={styles.texts}>
        <AppText variant="heading" align="center">
          {title}
        </AppText>
        {props.message ? (
          <AppText color="textMuted" align="center">
            {props.message}
          </AppText>
        ) : null}
      </View>

      {isError && props.onRetry ? (
        <AppButton
          title="Try again"
          icon="refresh"
          variant="secondary"
          fullWidth={false}
          style={styles.action}
          onPress={props.onRetry}
        />
      ) : null}
      {!isError && props.actionLabel && props.onAction ? (
        <AppButton
          title={props.actionLabel}
          icon="add"
          fullWidth={false}
          style={styles.action}
          onPress={props.onAction}
        />
      ) : null}
    </Animated.View>
  );
}

const useStyles = makeStyles((t) => ({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: t.spacing.lg,
    padding: t.spacing.xl,
    minHeight: 320,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: t.radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  texts: { gap: t.spacing.xs, maxWidth: 280 },
  action: { alignSelf: "center" },
}));
