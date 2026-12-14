import { useTheme } from "@/hooks/use-theme";
import { alpha } from "@/utils/color";
import { DimensionValue, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";

type Props = {
  /** Where the wave starts, from the top of its parent. Default "40%" */
  top?: DimensionValue;
};

/** Soft layered wave in the brand color, behind a screen's lower part. For special screens only (login, success). */
export function WaveBackground({ top = "40%" }: Props) {
  const t = useTheme();

  return (
    <Svg
      style={[StyleSheet.absoluteFill, { top }]}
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
  );
}
