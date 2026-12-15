import { makeStyles, useTheme } from "@/hooks/use-theme";
import { haptic } from "@/utils/haptics";
import { ComponentProps, useEffect, useState } from "react";
import { Pressable, TextInput } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import {
  FieldLabel,
  FieldMessage,
  fieldBox,
  fieldLook,
  useHover,
} from "./Field";
import { Icon, IconName } from "./Icon";

type Props = ComponentProps<typeof TextInput> & {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: IconName;
  /** Show an ✕ button when there is text */
  clearable?: boolean;
  /** Not available right now: greyed out, can't be focused or changed */
  disabled?: boolean;
  /** Shows a value that can't be changed, but can still be read and copied (lock icon) */
  readOnly?: boolean;
};

/**
 * Text field with every state:
 *   default (empty) · hover · focus (typing) · filled · error · disabled · read-only
 * Looks come from fieldLook() in Field.tsx, shared with Select, DatePicker and TextArea.
 */
export function AppInput({
  label,
  error,
  hint,
  leftIcon,
  clearable,
  disabled: disabledProp,
  readOnly,
  secureTextEntry,
  editable = true,
  value,
  onChangeText,
  onFocus,
  onBlur,
  style,
  ref,
  ...rest
}: Props) {
  const t = useTheme();
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secureTextEntry);
  const { hovered, hoverProps } = useHover();

  // editable={false} still works (older code), and means "disabled"
  const disabled = disabledProp || !editable;
  const look = fieldLook(t, {
    focused,
    hovered,
    filled: !!value,
    error,
    disabled,
    readOnly,
  });

  // Smooth border color change between states + a shake when an error appears
  const { borderColor } = look;
  const shakeX = useSharedValue(0);
  const fieldAnim = useAnimatedStyle(() => ({
    borderColor: withTiming(borderColor, { duration: 150 }),
    transform: [{ translateX: shakeX.value }],
  }));

  useEffect(() => {
    if (!error) return;
    haptic.error();
    shakeX.value = withSequence(
      withTiming(-6, { duration: 50 }),
      withTiming(6, { duration: 50 }),
      withTiming(-4, { duration: 50 }),
      withTiming(4, { duration: 50 }),
      withTiming(0, { duration: 50 }),
    );
  }, [error, shakeX]);

  const showClear = clearable && !!value && !disabled && !readOnly;

  return (
    // Pressable only for hover (mouse / trackpad); taps go straight to the TextInput
    <Pressable style={styles.wrapper} accessible={false} {...hoverProps}>
      <FieldLabel label={label} color={look.label} />

      <Animated.View
        style={[
          styles.field,
          {
            backgroundColor: look.backgroundColor,
            boxShadow: look.boxShadow,
            borderStyle: look.borderStyle,
          },
          fieldAnim,
        ]}
      >
        {leftIcon ? <Icon name={leftIcon} color={look.icon} /> : null}

        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          editable={!disabled}
          readOnly={readOnly}
          focusable={!disabled}
          secureTextEntry={hidden}
          placeholderTextColor={t.colors.textMuted}
          selectionColor={t.colors.primary}
          accessibilityLabel={label}
          accessibilityState={{ disabled }}
          style={[styles.input, { color: look.textColor }, style]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />

        {readOnly ? (
          <Icon name="lock-closed-outline" size={18} color="textMuted" />
        ) : null}

        {showClear ? (
          <Pressable
            onPress={() => onChangeText?.("")}
            hitSlop={10}
            accessibilityLabel="Clear text"
          >
            <Icon name="close-circle" size={18} color="textMuted" />
          </Pressable>
        ) : null}

        {secureTextEntry && !disabled ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={10}
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
          >
            <Icon
              name={hidden ? "eye-off-outline" : "eye-outline"}
              color="textMuted"
            />
          </Pressable>
        ) : null}
      </Animated.View>

      <FieldMessage error={error} hint={hint} />
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  wrapper: { gap: t.spacing.xs + 2 },
  field: fieldBox(t), // shared with Select, DatePicker… → all fields look identical
  input: {
    flex: 1,
    paddingVertical: t.spacing.sm,
    ...t.typography.body,
  },
}));
