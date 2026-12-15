import { useTheme } from "@/hooks/use-theme";
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from "react-native-svg";

/** Which mess windows have the lights on: [column, row] */
const LIT = new Set(["0,0", "2,0", "1,1", "3,1", "0,2", "2,2", "1,3", "3,3"]);
const WINDOW_X = [162, 182, 202, 222];
const WINDOW_Y = [84, 106, 128, 150];

/**
 * Login artwork: a house and a mess building on the map, with a "fixed" badge.
 * Soft, rounded shapes drawn in the theme colors, so it follows light/dark mode and brand.ts.
 */
export function LoginIllustration({ width = 300 }: { width?: number }) {
  const t = useTheme();
  const c = t.colors;

  // Shared outline style: rounded joins and ends everywhere
  const line = {
    stroke: c.text,
    strokeWidth: 2,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
  };
  const lit = { fill: c.warning, fillOpacity: t.dark ? 0.8 : 0.45 }; // warm light in the windows
  const dim = { fill: c.primary, fillOpacity: 0.12 };

  return (
    <Svg width={width} height={width * (220 / 320)} viewBox="0 0 320 220">
      {/* Backdrop + clouds */}
      <Circle cx={164} cy={114} r={98} fill={c.primary} fillOpacity={0.1} />
      <Circle cx={164} cy={114} r={72} fill={c.primary} fillOpacity={0.06} />
      <Rect x={232} y={26} width={40} height={13} rx={6.5} fill={c.border} />
      <Rect x={244} y={18} width={20} height={13} rx={6.5} fill={c.border} />
      <Rect x={38} y={44} width={28} height={10} rx={5} fill={c.border} />

      {/* Mess building: rounded top corners, flat on the ground */}
      <Path
        d="M150 192 V78 A12 12 0 0 1 162 66 H236 A12 12 0 0 1 248 78 V192 Z"
        fill={c.surface}
        {...line}
      />
      <Path
        d="M150 192 V78 A12 12 0 0 1 162 66 H236 A12 12 0 0 1 248 78 V192 Z"
        fill="#000"
        fillOpacity={t.dark ? 0.15 : 0.05}
      />
      <Rect
        x={144}
        y={58}
        width={110}
        height={16}
        rx={8}
        fill={c.primary}
        {...line}
      />
      {WINDOW_Y.map((y, row) =>
        WINDOW_X.map((x, col) => (
          <Rect
            key={`${col},${row}`}
            x={x}
            y={y}
            width={12}
            height={12}
            rx={3.5}
            {...(LIT.has(`${col},${row}`) ? lit : dim)}
            {...line}
          />
        )),
      )}
      <Path
        d="M188 192 V178 A11 11 0 0 1 210 178 V192"
        fill={c.primary}
        fillOpacity={0.55}
        {...line}
      />

      {/* Tree */}
      <Line x1={40} y1={192} x2={40} y2={166} {...line} />
      <Circle
        cx={40}
        cy={156}
        r={14}
        fill={c.success}
        fillOpacity={0.85}
        {...line}
      />

      {/* House: chimney, walls, rounded roof, window, arched door */}
      <Rect
        x={110}
        y={86}
        width={12}
        height={30}
        rx={3}
        fill={c.surface}
        {...line}
      />
      <Path
        d="M58 192 V134 A10 10 0 0 1 68 124 H128 A10 10 0 0 1 138 134 V192 Z"
        fill={c.surface}
        {...line}
      />
      <Path
        d="M52 128 Q47 128 51 124 L93 90 Q98 86 103 90 L145 124 Q149 128 144 128 Z"
        fill={c.primary}
        {...line}
      />
      <Rect x={68} y={140} width={22} height={18} rx={4.5} {...lit} {...line} />
      <Path
        d="M104 192 V172 A9 9 0 0 1 122 172 V192"
        fill={c.primary}
        fillOpacity={0.55}
        {...line}
      />
      <Circle cx={117} cy={180} r={1.8} fill={c.text} />

      {/* Ground */}
      <Ellipse
        cx={164}
        cy={197}
        rx={130}
        ry={6}
        fill={c.text}
        fillOpacity={0.07}
      />
      <Line x1={28} y1={192} x2={300} y2={192} {...line} />

      {/* Bush in a pot */}
      <Rect
        x={258}
        y={178}
        width={22}
        height={14}
        rx={5}
        fill={c.accent}
        fillOpacity={0.7}
        {...line}
      />
      <Circle cx={262} cy={170} r={8} fill={c.success} {...line} />
      <Circle cx={276} cy={168} r={9} fill={c.success} {...line} />
      <Circle cx={269} cy={160} r={8} fill={c.success} {...line} />

      {/* Map pin */}
      <Path
        d="M98 66 C 98 66, 78 48, 78 34 A20 20 0 0 1 118 34 C 118 48, 98 66, 98 66 Z"
        fill={c.accent}
        {...line}
      />
      <Circle cx={98} cy={34} r={7.5} fill={c.surface} {...line} />
      <Ellipse
        cx={98}
        cy={70}
        rx={7}
        ry={2.5}
        fill={c.text}
        fillOpacity={0.12}
      />

      {/* "Fixed" badge */}
      <Circle cx={262} cy={64} r={19} fill={c.success} fillOpacity={0.18} />
      <Circle cx={262} cy={64} r={13} fill={c.success} />
      <Path
        d="M256 64 L260 68 L268 60"
        stroke={c.onPrimary}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Sparkles */}
      <G stroke={c.warning} strokeWidth={2} strokeLinecap="round">
        <Line x1={134} y1={30} x2={134} y2={38} />
        <Line x1={130} y1={34} x2={138} y2={34} />
        <Line x1={290} y1={118} x2={290} y2={124} />
        <Line x1={287} y1={121} x2={293} y2={121} />
      </G>
    </Svg>
  );
}
