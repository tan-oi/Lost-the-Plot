import { loadFonts, loadJson, loadScript, type Font } from "../load";
import type { DrawOptions } from "../types";

// Starts the paper kit (the code in kits/paper) and gets its pictures and fonts.
// This file also lists the kit functions we use, so our editor can help us.

/** What the AI writes: only what to show. */
export type SceneList = { title?: string; mood?: string; scenes: object[] };
/** What the kit draws: the same scenes, with a place, a time and a colour for everything. */
export type FullList = { title?: string; mood?: string; scenes: { s: number }[] };

export type PaperFilm = {
  canvas: HTMLCanvasElement;
  seconds: number;
  /** When each scene starts. */
  starts: number[];
  ready: Promise<void>;
  draw(second: number, options?: DrawOptions): void;
};

export type PaperKit = {
  B: {
    PICTURES: object | null;
    readList(text: string): Partial<SceneList> | null;
    useDrawings(film: object): string[];
    finishDrawings(film: object, shapes: Record<string, string>): object;
  };
  direct(list: SceneList): FullList;
  findMistakes(list: SceneList): string[];
  makePaperFilm(list: FullList): PaperFilm;
  makeSound(
    film: PaperFilm,
    list: FullList,
  ): { L: Float32Array<ArrayBuffer>; R: Float32Array<ArrayBuffer>; rate: number };
};

const FONTS: Font[] = [
  { family: "PF", file: "PF-900-normal", weight: "900" },
  { family: "PF", file: "PF-900-italic", weight: "900", style: "italic" },
  { family: "LF", file: "LF-800-normal", weight: "800" },
  { family: "LF", file: "LF-700-normal", weight: "700" },
  { family: "CV", file: "CV-700-normal", weight: "700" },
  { family: "SE", file: "SE-400-normal", weight: "400" },
];

export async function startPaperKit(): Promise<PaperKit> {
  // The kit loads the fonts itself when a film starts. Here we only tell the browser where they are.
  const [pictures] = await Promise.all([
    loadJson<object>("/engine/paper-pictures.json"),
    loadScript("/engine/paper.js"),
    loadFonts(FONTS, [], ""),
  ]);
  const page = globalThis as unknown as { __kits: { paper(): PaperKit } };
  const kit = page.__kits.paper();
  // A copy, because the drawings of one film must not get into the next one.
  kit.B.PICTURES = { ...pictures };
  return kit;
}
