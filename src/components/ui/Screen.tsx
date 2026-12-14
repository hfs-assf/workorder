import { useHideTabBarOnScroll } from "@/hooks/tab-bar-visibility";
import { makeStyles, useTheme } from "@/hooks/use-theme";
import { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import {
  Edge,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

type Props = {
  children: ReactNode;
  scroll?: boolean; // wrap content in a ScrollView (forms, long pages)
  padded?: boolean; // default padding around content
  edges?: Edge[]; // which sides respect the notch / home bar
  background?: "glow" | "plain"; // 'glow' = soft color glows behind glass components
  /** Fixed header above the content (e.g. <AppHeader />). Shares the same background. */
  header?: ReactNode;
  /** Fixed bar under the header that stays visible while scrolling: filter chips, tabs, search */
  toolbar?: ReactNode;
  /** Screen sits above the floating tab bar → adds bottom space so content isn't hidden behind it */
  tabBar?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Base wrapper for every screen: background color, safe area, keyboard handling. */
export function Screen({
  children,
  scroll,
  padded = true,
  edges = ["top", "bottom"],
  background = "plain",
  header,
  toolbar,
  tabBar,
  style,
}: Props) {
  const t = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const onScroll = useHideTabBarOnScroll();

  // Space taken by the floating bar: bar height + gap under it + home-indicator area
  const tabBarSpace = tabBar
    ? t.layout.tabBarHeight +
      Math.max(insets.bottom, t.layout.tabBarGap) +
      t.spacing.lg
    : 0;
  const contentStyle = [
    padded && styles.padded,
    style,
    tabBar && { paddingBottom: tabBarSpace },
  ];

  // A header handles the top safe area itself; the tab bar handles the bottom one
  const safeEdges = edges.filter(
    (e) => !(header && e === "top") && !(tabBar && e === "bottom"),
  );

  return (
    <SafeAreaView
      style={[styles.safe, background === "glow" && styles.glow]}
      edges={safeEdges}
    >
      {header}
      {toolbar ? <View style={styles.toolbar}>{toolbar}</View> : null}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {scroll && tabBar ? (
          // Above the tab bar: scrolling down hides the bar, scrolling up shows it
          <Animated.ScrollView
            onScroll={onScroll}
            scrollEventThrottle={16}
            contentContainerStyle={[styles.grow, contentStyle]}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </Animated.ScrollView>
        ) : scroll ? (
          <ScrollView
            contentContainerStyle={[styles.grow, contentStyle]}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flex, contentStyle]}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((t) => ({
  safe: { flex: 1, backgroundColor: t.colors.background },
  glow: { backgroundImage: t.glass.backgroundImage },
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  padded: { padding: t.spacing.lg },
  // Same side padding as the content, so chips line up with the cards below
  toolbar: {
    paddingHorizontal: t.spacing.lg,
    paddingBottom: t.spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: t.colors.border,
  },
}));
