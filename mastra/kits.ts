import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { KitName } from "@/engine";
import type { ColorFilm, PaperFilm } from "./check-film";

// The kits, on the server. They only check here, the browser does the drawing.

export type Pictures = Record<string, unknown>;

/** The part of a kit about drawings made for one film (parts/drawn.js). It is the same in both kits. */
type Drawings = {
  checkDraw(film: object): string[];
  withStickers<Film extends object>(film: Film): Film;
  drawList(film: object): { name: string; line: string }[];
  checkDrawing(shapes: string): { fix: string[]; pic: { b: string } | null };
};
export type ColorKit = {
  B: Drawings & {
    missing(film: object): string[];
    picName(pictures: Pictures, name: string): string | null;
    addPic(name: string, picture: unknown): void;
    check(film: ColorFilm): { fix: string[] };
  };
};
export type PaperKit = {
  B: Drawings & { PICTURES: Pictures };
  findMistakes(film: PaperFilm, story: string): string[];
};

const loaded = new Map<KitName, { open: () => unknown; pictures: Pictures }>();

export function startKit<Kit>(name: KitName) {
  let files = loaded.get(name);
  if (!files) {
    // The same files that the browser loads. "npm run dev" and "npm run build" make them.
    const folder = join(process.cwd(), "public/engine");
    const code = readFileSync(join(folder, `${name}.js`), "utf8");
    const pictures = JSON.parse(readFileSync(join(folder, `${name}-pictures.json`), "utf8"));
    const box: { __kits?: Record<string, () => unknown> } = {};
    new Function("globalThis", code)(box);
    files = { open: box.__kits![name], pictures };
    loaded.set(name, files);
  }
  // A fresh kit every time, so two films never mix.
  return { kit: files.open() as Kit, pictures: files.pictures };
}
