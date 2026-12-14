import { useTheme } from "@/hooks/use-theme";
import { alpha } from "@/utils/color";
import Svg, { Circle, Ellipse, Line, Path, Rect } from "react-native-svg";

/** A house with a "fixed" badge and a toolbox, drawn in the theme colors (follows light/dark and brand.ts) */
export function LoginIllustration({ width = 260 }: { width?: number }) {
  const t = useTheme();
  const c = t.colors;
  const line = {
    stroke: c.text,
    strokeWidth: 2,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
  };

  return (
    <Svg width={width} height={width * (160 / 240)} viewBox="0 0 240 160">
      {/* Ground */}
      <Line x1={12} y1={148} x2={228} y2={148} {...line} />

      {/* Plant */}
      <Line x1={32} y1={148} x2={32} y2={116} {...line} />
      <Ellipse
        cx={25}
        cy={124}
        rx={8}
        ry={4}
        fill={c.success}
        rotation={-30}
        origin="25, 124"
      />
      <Ellipse
        cx={39}
        cy={116}
        rx={8}
        ry={4}
        fill={c.success}
        rotation={30}
        origin="39, 116"
      />

      {/* House */}
      <Rect x={130} y={40} width={12} height={24} fill={c.surface} {...line} />
      <Rect x={60} y={72} width={92} height={76} fill={c.surface} {...line} />
      <Path d="M50 76 L106 30 L162 76 Z" fill={c.primary} {...line} />
      <Rect
        x={70}
        y={90}
        width={20}
        height={18}
        rx={2}
        fill={alpha(c.primary, 0.25)}
        {...line}
      />
      <Rect
        x={122}
        y={90}
        width={20}
        height={18}
        rx={2}
        fill={alpha(c.primary, 0.25)}
        {...line}
      />
      <Rect
        x={95}
        y={106}
        width={22}
        height={42}
        rx={2}
        fill={alpha(c.primary, 0.5)}
        {...line}
      />
      <Circle cx={111} cy={128} r={1.8} fill={c.text} />

      {/* "Fixed" badge */}
      <Circle cx={186} cy={46} r={20} fill={c.success} />
      <Path
        d="M176 46 L183 53 L197 39"
        stroke={c.onPrimary}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Toolbox */}
      <Path d="M180 120 V112 H200 V120" fill="none" {...line} />
      <Rect
        x={168}
        y={120}
        width={44}
        height={28}
        rx={4}
        fill={c.accent}
        {...line}
      />
      <Line x1={168} y1={131} x2={212} y2={131} {...line} />
    </Svg>
  );
}
