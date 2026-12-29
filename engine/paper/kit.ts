import { indianFontsFor } from "../indian-fonts";
import { loadFonts, loadJson, loadScript, type Font } from "../load";
import type { DrawOptions } from "../types";
import type { VoiceClip } from "../voices";

// Starts the paper kit (the code in kits/paper) and gets its pictures and fonts.
// This file also lists the kit functions we use, so our editor can help us.

/** What the AI writes: only what to show. */
export type SceneList = {
  title?: string;
  mood?: string;
  scenes: { show?: string; says?: string }[];
};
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
  /** `voices` has one clip for each scene. The scene then lasts as long as its clip. */
  direct(list: SceneList, voices: (VoiceClip | null)[]): FullList;
  findMistakes(list: SceneList): string[];
  makePaperFilm(list: FullList): PaperFilm;
  makeSound(
    film: PaperFilm,
    list: FullList,
  ): { L: Float32Array<ArrayBuffer>; R: Float32Array<ArrayBuffer>; rate: number };
};

const ENGLISH_FONTS: Font[] = [
  { family: "PF", file: "PF-900-normal", weight: "900" },
  { family: "PF", file: "PF-900-italic", weight: "900", style: "italic" },
  { family: "LF", file: "LF-800-normal", weight: "800" },
  { family: "LF", file: "LF-700-normal", weight: "700" },
  { family: "CV", file: "CV-700-normal", weight: "700" },
  { family: "SE", file: "SE-400-normal", weight: "400" },
];
const FONTS = [...ENGLISH_FONTS, ...ENGLISH_FONTS.flatMap(indianFontsFor)];
const STYLES = ENGLISH_FONTS.map(
  ({ family, weight, style = "normal" }) => `${style} ${weight} 40px ${family}`,
);

export async function startPaperKit(): Promise<PaperKit> {
  const [pictures] = await Promise.all([
    loadJson<object>("/engine/paper-pictures.json"),
    loadScript("/engine/paper.js"),
  ]);
  const page = globalThis as unknown as { __kits: { paper(): PaperKit } };
  const kit = page.__kits.paper();
  // A copy, because the drawings of one film must not get into the next one.
  kit.B.PICTURES = { ...pictures };
  return kit;
}

/** Loads the fonts for the words of this film. The kit itself only asks for English letters. */
export const loadFilmFonts = (words: string) => loadFonts(FONTS, STYLES, words);
