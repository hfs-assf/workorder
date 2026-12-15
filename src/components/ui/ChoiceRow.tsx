import { ReactNode } from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { makeStyles, useTheme } from "@/hooks/use-theme";
import { alpha } from "@/utils/color";

import { AppText } from "./AppText";
import { PressableScale, stateLayer } from "./PressableScale";

type Props = {
  control: ReactNode; // the box / circle / switch
  label?: string;
  description?: string;
  controlPosition?: "left" | "right";
  disabled?: boolean;
  onPress: () => void;
  accessibilityRole: "checkbox" | "radio" | "switch";
  checked: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Shared layout for Checkbox, Radio and Switch:
 * the whole row (control + label + description) is tappable — bigger touch target.
 */
export function ChoiceRow({
  control,
  label,
  description,
  controlPosition = "left",
  disabled,
  onPress,
  accessibilityRole,
  checked,
  style,
}: Props) {
  const t = useTheme();
  const styles = useStyles();

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      haptic="select"
      scaleTo={0.98}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={label}
      style={(s) => [
        styles.row,
        controlPosition === "right" && styles.reverse,
        { backgroundColor: alpha(t.colors.text, stateLayer(t, s)) }, // soft highlight behind the whole row
        disabled && styles.disabled,
        style,
      ]}
    >
      {control}
      {label || description ? (
        <View style={styles.texts}>
          {label ? <AppText>{label}</AppText> : null}
          {description ? (
            <AppText variant="caption" color="textMuted">
              {description}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </PressableScale>
  );
}

const useStyles = makeStyles((t) => ({
  // Small inner padding + matching negative margin: the highlight has room, the content stays aligned
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: t.spacing.md,
    paddingVertical: t.spacing.xs,
    paddingHorizontal: t.spacing.sm,
    marginHorizontal: -t.spacing.sm,
    borderRadius: t.radius.md,
  },
  reverse: { flexDirection: "row-reverse" },
  texts: { flex: 1, gap: 2 },
  disabled: { opacity: t.state.disabledOpacity },
}));
