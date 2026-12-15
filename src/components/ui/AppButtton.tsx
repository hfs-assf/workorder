import { makeStyles, useTheme } from "@/hooks/use-theme";
import { alpha, mix } from "@/utils/color";
import { ActivityIndicator, StyleProp, View, ViewStyle } from "react-native";

import { AppText } from "./AppText";
import { Icon, IconName } from "./Icon";
import { InteractionState, PressableScale, stateLayer } from "./PressableScale";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

type Props = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconPosition?: "left" | "right";
  /** Busy: shows a spinner, keeps its color, can't be pressed */
  loading?: boolean;
  /** Not available right now: greyed out, can't be pressed or focused */
  disabled?: boolean;
  fullWidth?: boolean;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Button with every interaction state:
 *   default · hover (pointer) · pressed · focused (keyboard) · loading · disabled
 * State tracking, the focus ring and the 44×44 touch area come from PressableScale;
 * state strengths come from theme.state, so all buttons react the same way.
 */
export function AppButton({
  title,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "left",
  loading = false,
  disabled = false,
  fullWidth = true,
  haptic = true,
  style,
}: Props) {
  const t = useTheme();
  const styles = useStyles();
  const c = t.colors;

  // Text / icon color per variant
  const fg: Record<Variant, string> = {
    primary: c.onPrimary,
    danger: c.onPrimary,
    secondary: c.primary,
    outline: c.text,
    ghost: c.primary,
  };

  // Background per variant, with the state layer (hover / focus / pressed) blended in
  const bg = (variant: Variant, layer: number) =>
    ({
      primary: mix(c.primary, c.onPrimary, layer),
      danger: mix(c.danger, c.onPrimary, layer),
      secondary: alpha(c.primary, 0.1 + layer),
      outline: mix(c.surface, c.text, layer),
      ghost: alpha(c.primary, layer),
    })[variant];

  // Disabled is neutral grey (not brand color), so it never looks tappable
  const color = disabled ? alpha(c.text, t.state.disabledContent) : fg[variant];
  const backgroundColor = (s: InteractionState) =>
    disabled
      ? variant === "ghost"
        ? "transparent"
        : alpha(c.text, t.state.disabledContainer)
      : bg(variant, stateLayer(t, s));

  const iconEl = icon ? (
    <Icon name={icon} size={size === "sm" ? 16 : 18} tint={color} />
  ) : null;
  const blocked = disabled || loading;

  return (
    <PressableScale
      onPress={onPress}
      disabled={blocked}
      focusable={!disabled}
      haptic={haptic ? "tap" : false}
      scaleTo={0.96}
      accessibilityLabel={title}
      accessibilityState={{ disabled: blocked, busy: loading }}
      style={(s) => [
        styles.base,
        styles[size],
        fullWidth ? styles.fullWidth : styles.inline,
        variant === "outline" && styles.outline,
        variant === "outline" && disabled && styles.outlineDisabled,
        { backgroundColor: backgroundColor(s) },
        style,
      ]}
    >
      {/* Content stays in place while loading so the button doesn't change size */}
      <View style={[styles.content, loading && styles.hidden]}>
        {iconPosition === "left" && iconEl}
        <AppText
          variant={size === "sm" ? "label" : "body"}
          style={[styles.text, { color }]}
          numberOfLines={1}
        >
          {title}
        </AppText>
        {iconPosition === "right" && iconEl}
      </View>
      {loading ? (
        <ActivityIndicator color={color} style={styles.spinner} />
      ) : null}
    </PressableScale>
  );
}

const useStyles = makeStyles((t) => ({
  base: {
    borderRadius: t.radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  sm: { height: t.controlHeight.sm, paddingHorizontal: t.spacing.md },
  md: { height: t.controlHeight.md, paddingHorizontal: t.spacing.lg + 4 },
  lg: { height: t.controlHeight.lg, paddingHorizontal: t.spacing.xl },
  fullWidth: { alignSelf: "stretch" },
  inline: { alignSelf: "flex-start" },
  content: { flexDirection: "row", alignItems: "center", gap: t.spacing.sm },
  hidden: { opacity: 0 },
  spinner: { position: "absolute" },
  text: { ...t.font("semibold"), letterSpacing: 0.2 },
  outline: { borderWidth: 1, borderColor: t.colors.border },
  outlineDisabled: {
    borderColor: alpha(t.colors.text, t.state.disabledContainer),
  },
}));
