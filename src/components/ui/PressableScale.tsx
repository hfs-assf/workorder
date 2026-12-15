import { Theme } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { alpha } from "@/utils/color";
import { haptic as haptics, HapticType } from "@/utils/haptics";
import { useState } from "react";
import {
  Insets,
  LayoutChangeEvent,
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const SPRING = { damping: 18, stiffness: 350 };

/** Smallest comfortable touch area, in points (Apple: 44 pt, Material: 48 dp) */
const MIN_TOUCH = 44;

/** What the user is doing with a tappable thing right now */
export type InteractionState = {
  pressed: boolean;
  hovered: boolean;
  focused: boolean;
};

/**
 * How strong the state layer should be: pressed > focused > hovered > none.
 *   backgroundColor: mix(base, overlay, stateLayer(t, state))
 */
export function stateLayer(t: Theme, s: InteractionState) {
  return s.pressed
    ? t.state.pressed
    : s.focused
      ? t.state.focus
      : s.hovered
        ? t.state.hover
        : 0;
}

type Props = Omit<PressableProps, "style"> & {
  /** A style, or a function of the interaction state: style={(s) => [base, { backgroundColor: … }]} */
  style?:
    | StyleProp<ViewStyle>
    | ((state: InteractionState) => StyleProp<ViewStyle>);
  /** How much it shrinks while pressed (0.96 = 4% smaller). Default 0.97 */
  scaleTo?: number;
  /** Vibration on press, or false for none. Default "tap" */
  haptic?: HapticType | false;
  /** Ring around it when reached with a keyboard. Default true */
  focusRing?: boolean;
};

/**
 * The base for every tappable thing (buttons, cards, chips, list rows…). Gives all of them:
 * - shrink + vibration on press
 * - hover / pressed / focused state for styling (see `style` as a function)
 * - a keyboard focus ring
 * - a touch area of at least 44×44, even when the visible element is smaller
 */
export function PressableScale({
  scaleTo = 0.97,
  haptic = "tap",
  focusRing = true,
  hitSlop,
  onPress,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  onFocus,
  onBlur,
  onLayout,
  style,
  ...rest
}: Props) {
  const t = useTheme();
  const [pressed, setPressed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [autoSlop, setAutoSlop] = useState<Insets>();

  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // Grow the touch area (not the look) of anything smaller than MIN_TOUCH
  const measure = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    const x = Math.max(0, (MIN_TOUCH - width) / 2);
    const y = Math.max(0, (MIN_TOUCH - height) / 2);
    setAutoSlop(x || y ? { left: x, right: x, top: y, bottom: y } : undefined);
    onLayout?.(e);
  };

  const state: InteractionState = { pressed, hovered, focused };
  const resolved = typeof style === "function" ? style(state) : style;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      hitSlop={hitSlop ?? autoSlop}
      onLayout={measure}
      onPress={(e) => {
        if (haptic) haptics[haptic]();
        onPress?.(e);
      }}
      onPressIn={(e) => {
        setPressed(true);
        scale.value = withSpring(scaleTo, SPRING);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        scale.value = withSpring(1, SPRING);
        onPressOut?.(e);
      }}
      onHoverIn={(e) => {
        setHovered(true);
        onHoverIn?.(e);
      }}
      onHoverOut={(e) => {
        setHovered(false);
        onHoverOut?.(e);
      }}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[
        resolved,
        focusRing &&
          focused && {
            boxShadow: `0px 0px 0px ${t.state.focusRing}px ${alpha(t.colors.primary, 0.45)}`,
          },
        animatedStyle,
      ]}
    />
  );
}
