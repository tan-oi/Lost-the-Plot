import { startColorKit } from "./color/kit";
import type { KitName } from "./index";
import { startPaperKit } from "./paper/kit";

/** Drawings by name: { "sack of dry fruits": "<path .../>..." } */
export type Shapes = Record<string, string>;

/**
 * Puts the drawings into the film, so it looks the same forever.
 * The kit checks every one again. A thing without a good drawing becomes a sticker.
 */
export async function finishDrawings(kitName: KitName, film: object, shapes: Shapes) {
  const { B } = kitName === "color" ? await startColorKit() : await startPaperKit();
  return B.finishDrawings(film, shapes);
}
