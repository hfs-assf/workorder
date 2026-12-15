/**
 * Shared pieces for every form field (AppInput, Select, DatePicker, TextArea…):
 * the label above, the message below, the box style and the state looks, so all fields look identical.
 */
import { colorName, Theme } from "@/constants/theme";
import { makeStyles, useTheme } from "@/hooks/use-theme";
import { alpha, mix } from "@/utils/color";
import { useState } from "react";
import { View, ViewStyle } from "react-native";

import { AppText } from "./AppText";
import { Icon, IconName } from "./Icon";
import { PressableScale } from "./PressableScale";

/** Box style for a field. Use inside makeStyles: `field: fieldBox(t)` */
export function fieldBox(t: Theme): ViewStyle {
  return {
    flexDirection: "row",
    alignItems: "center",
    gap: t.spacing.sm,
    minHeight: t.controlHeight.md,
    paddingHorizontal: t.spacing.md,
    borderWidth: 1.5,
    borderColor: t.colors.border,
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
  };
}

// ── Field states ──────────────────────────────────────────────────────────

/** Everything that can affect how a field looks */
export type FieldState = {
  focused?: boolean; // typing in it / its picker is open
  hovered?: boolean; // pointer over it (mouse, trackpad, web)
  filled?: boolean; // has a value
  error?: string; // invalid
  disabled?: boolean; // not available: greyed out, can't be used
  readOnly?: boolean; // shows a value that can't be changed (can still be read and copied)
};

/**
 * How a field looks in each state. ONE place for every field (AppInput, TextArea, Select, DatePicker…),
 * so they always match. Strongest state wins: disabled > read-only > error > focus > hover > filled > default.
 */
export function fieldLook(t: Theme, s: FieldState) {
  const c = t.colors;
  const ring = (color: string, opacity: number) =>
    `0px 0px 0px ${t.state.focusRing}px ${alpha(color, opacity)}`;

  if (s.disabled) {
    return {
      borderColor: alpha(c.text, t.state.disabledContainer),
      backgroundColor: c.surfaceMuted,
      boxShadow: "none",
      textColor: alpha(c.text, t.state.disabledContent),
      label: "textMuted" as colorName,
      icon: "textMuted" as colorName,
      borderStyle: "solid" as const,
    };
  }
  if (s.readOnly) {
    return {
      borderColor: c.border,
      backgroundColor: c.surfaceMuted,
      boxShadow: "none",
      textColor: c.text, // fully readable: it's information, not a disabled control
      label: "text" as colorName,
      icon: "textMuted" as colorName,
      borderStyle: "dashed" as const, // "you can look, not change"
    };
  }
  if (s.error) {
    return {
      borderColor: c.danger,
      backgroundColor: c.surface,
      boxShadow: ring(c.danger, 0.12),
      textColor: c.text,
      label: "danger" as colorName,
      icon: "danger" as colorName,
      borderStyle: "solid" as const,
    };
  }
  if (s.focused) {
    return {
      borderColor: c.primary,
      backgroundColor: c.surface,
      boxShadow: ring(c.primary, 0.15),
      textColor: c.text,
      label: "primary" as colorName,
      icon: "primary" as colorName,
      borderStyle: "solid" as const,
    };
  }
  return {
    // hover darkens the border a little more than "filled" does
    borderColor: s.hovered
      ? mix(c.border, c.text, 0.3)
      : s.filled
        ? mix(c.border, c.text, 0.15)
        : c.border,
    backgroundColor: c.surface,
    boxShadow: "none",
    textColor: c.text,
    label: "text" as colorName,
    icon: (s.filled ? "text" : "textMuted") as colorName,
    borderStyle: "solid" as const,
  };
}

/** Hover tracking for fields: spread `hoverProps` onto a Pressable */
export function useHover() {
  const [hovered, setHovered] = useState(false);
  return {
    hovered,
    hoverProps: {
      onHoverIn: () => setHovered(true),
      onHoverOut: () => setHovered(false),
    },
  };
}

export function FieldLabel({
  label,
  color = "text",
}: {
  label?: string;
  color?: colorName;
}) {
  if (!label) return null;
  return (
    <AppText variant="label" color={color}>
      {label}
    </AppText>
  );
}

export function FieldMessage({
  error,
  hint,
}: {
  error?: string;
  hint?: string;
}) {
  const styles = useStyles();
  if (error) {
    return (
      <View style={styles.row}>
        <Icon name="alert-circle" size={14} color="danger" />
        <AppText variant="caption" color="danger">
          {error}
        </AppText>
      </View>
    );
  }
  if (hint)
    return (
      <AppText variant="caption" color="textMuted">
        {hint}
      </AppText>
    );
  return null;
}

type TriggerProps = {
  /** Text shown in the field (selected value), or undefined to show the placeholder */
  valueText?: string;
  placeholder: string;
  icon?: IconName;
  /** Icon on the right: chevron-down for Select, calendar for DatePicker… */
  rightIcon?: IconName;
  onPress: () => void;
  active?: boolean;
  error?: string;
  disabled?: boolean;
  readOnly?: boolean;
  accessibilityLabel?: string;
};

/**
 * A field that opens something when tapped (Select, DatePicker, TimePicker…).
 * Looks exactly like AppInput, but isn't typed into.
 */
export function FieldTrigger({
  valueText,
  placeholder,
  icon,
  rightIcon = "chevron-down",
  onPress,
  active,
  error,
  disabled,
  readOnly,
  accessibilityLabel,
}: TriggerProps) {
  const t = useTheme();
  const styles = useStyles();
  const { hovered, hoverProps } = useHover();
  const look = fieldLook(t, {
    focused: active,
    hovered,
    filled: !!valueText,
    error,
    disabled,
    readOnly,
  });
  const locked = disabled || readOnly;

  return (
    <PressableScale
      onPress={onPress}
      disabled={locked}
      haptic="tap"
      scaleTo={0.99}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: locked, expanded: active }}
      {...hoverProps}
      style={[
        styles.field,
        {
          borderColor: look.borderColor,
          backgroundColor: look.backgroundColor,
          boxShadow: look.boxShadow,
          borderStyle: look.borderStyle,
        },
      ]}
    >
      {icon ? <Icon name={icon} color={look.icon} /> : null}
      <AppText
        style={[
          styles.valueText,
          valueText ? { color: look.textColor } : undefined,
        ]}
        color="textMuted"
        numberOfLines={1}
      >
        {valueText ?? placeholder}
      </AppText>
      <Icon
        name={readOnly ? "lock-closed-outline" : rightIcon}
        size={18}
        color="textMuted"
      />
    </PressableScale>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: "row", alignItems: "center", gap: t.spacing.xs },
  field: fieldBox(t),
  valueText: { flex: 1 },
}));
