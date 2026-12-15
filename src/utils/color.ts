/**
 * Same color, different opacity.
 *   alpha('#1E6FD9', 0.2) → 'rgba(30, 111, 217, 0.2)'
 * Use this instead of writing rgba() by hand, so colors always come from the theme.
 */
export function alpha(hex: string, opacity: number): string {
  let h = hex.replace("#", "");
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join(""); // #abc → #aabbcc
  const n = parseInt(h.slice(0, 6), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

/**
 * Blend two solid colors: mix("#1D5FA8", "#FFFFFF", 0.12) = the blue with 12% white on top.
 * Used for hover / pressed backgrounds, so they stay solid (no see-through).
 */
export function mix(bottom: string, top: string, amount: number): string {
  const rgb = (hex: string) => {
    let h = hex.replace("#", "");
    if (h.length === 3)
      h = h
        .split("")
        .map((c) => c + c)
        .join("");
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [r1, g1, b1] = rgb(bottom);
  const [r2, g2, b2] = rgb(top);
  const m = (a: number, b: number) => Math.round(a + (b - a) * amount);
  return `rgb(${m(r1, r2)}, ${m(g1, g2)}, ${m(b1, b2)})`;
}
