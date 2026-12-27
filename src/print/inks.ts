/** Same values as the colour tokens in globals.css. */
export const INKS = {
  ground: "#dde0da",
  ink: "#161a17",
  red: "#a8261a",
  green: "#1f5b3a",
  yellow: "#f2c230",
} as const;

export type Ink = keyof typeof INKS;

export const toRgb = (ink: Ink) => {
  const value = parseInt(INKS[ink].slice(1), 16);
  return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255] as const;
};
