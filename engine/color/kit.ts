import { indianFontsFor } from "../indian-fonts";
import { loadFonts, loadJson, loadScript } from "../load";

// Starts the color kit (the code in kits/color/parts) and gets its pictures and fonts.
// This file also lists the kit functions we use, so our editor can help us.

export type Shot = { shot?: string; says?: string; thing?: unknown };
export type ShotList = { title?: string; shots: Shot[] };
export type KitFilm = {
  title: string;
  seconds: number;
  mood?: string;
  /** False hides the words. */
  captions: boolean;
  shots: { start: number; seconds: number }[];
  draw(second: number): void;
};
export type VoiceClip = { seconds: number; rate: number; L: Float32Array; R: Float32Array | null };
export type KitOptions = { clips?: Record<string, VoiceClip> };

export type ColorKit = {
  /** The kit's shared box. Everything the kit can do is in here. */
  B: {
    /** The brush the kit is drawing with now. */
    g: CanvasRenderingContext2D;
    quality: number;
    MOODS: Record<string, unknown>;
    readList(text: string): Partial<ShotList> | null;
    check(text: string, options: KitOptions): { fix: string[] };
    missing(list: ShotList): string[];
    picName(pictures: object, name: string): string | null;
    addPic(name: string, picture: unknown): void;
    useDrawings(film: object): string[];
    finishDrawings(film: object, shapes: Record<string, string>): object;
    picsReady(): Promise<unknown>;
    film(list: ShotList, options: KitOptions): KitFilm;
    pick(from: object, name: unknown, fallback: string, what: string): string;
    scoreFor(film: KitFilm, mood: string): { L: Float32Array; R: Float32Array; rate: number };
  };
};

export async function startColorKit(): Promise<ColorKit> {
  await loadScript("/engine/color.js");
  const page = globalThis as unknown as { __kits: { color(): ColorKit } };
  return page.__kits.color();
}

/** The kit can't draw everything itself. For the rest, it uses a small picture with a matching name. */
export async function addPictures({ B }: ColorKit, list: ShotList) {
  const missingNames = B.missing(list);
  if (missingNames.length > 0) {
    const pictures = await loadJson<Record<string, unknown>>("/engine/color-pictures.json");
    for (const name of missingNames) {
      const match = B.picName(pictures, name);
      if (match) B.addPic(name, pictures[match]);
    }
  }
  await B.picsReady();
}

const FONTS = [
  { family: "Fredoka", file: "fredoka", weight: "600" },
  ...indianFontsFor({ family: "Plot Words", weight: "400 800" }),
];

/** Loads the fonts for the words that will be on the screen. */
export async function loadFilmFonts(list: ShotList) {
  const words = [list.title, ...list.shots.map((shot) => shot?.says)].join(" ");
  await loadFonts(FONTS, ["600 40px Fredoka", '700 40px "Plot Words"'], words);
}
