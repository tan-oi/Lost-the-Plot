export const clamp = (value: number, least = 0, most = 1) => Math.max(least, Math.min(most, value));
export const mix = (from: number, to: number, part: number) => from + (to - from) * part;
/** Where a value is between two others, from 0 to 1. */
export const between = (value: number, from: number, to: number) =>
  clamp((value - from) / (to - from));
/** Starts slow, ends slow. */
export const smooth = (part: number) => (part < 0.5 ? 4 * part ** 3 : 1 - (-2 * part + 2) ** 3 / 2);
/** Looks random, but the same number always gives the same answer. */
export function scatter(number: number) {
  const wild = Math.sin(number * 127.1 + 311.7) * 43758.5453;
  return wild - Math.floor(wild);
}

export type Box = { x: number; y: number; width: number; height: number };
export const middleOf = ({ x, y, width, height }: Box) => ({ x: x + width / 2, y: y + height / 2 });
