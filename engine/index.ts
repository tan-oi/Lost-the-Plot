import { openColorFilm } from "./color";
import { openPaperFilm } from "./paper";
import type { Film, FilmOptions } from "./types";

// All our kits, by name. A new kit is one new line here.
const kits = {
  color: openColorFilm,
  paper: openPaperFilm,
};

export type KitName = keyof typeof kits;
export const kitNames = Object.keys(kits) as KitName[];

// JSON goes in, a film that is ready to play comes out.
export async function openFilm(
  kitName: KitName,
  json: string | object,
  options: FilmOptions = {},
): Promise<Film> {
  // 1. Check that we have this kit.
  if (!kitNames.includes(kitName)) {
    throw new Error(`There is no "${kitName}" kit. Use one of: ${kitNames.join(", ")}.`);
  }

  // 2. The kit reads text, so turn the JSON into text if it isn't already.
  const text = typeof json === "string" ? json : JSON.stringify(json);

  // 3. Give it to the kit, and return the film.
  const openKit = kits[kitName];
  return openKit(text, options);
}

// Things other files can use from here.
export { finishDrawings, type Shapes } from "./drawings";
export { saveMp4, toBuffer } from "./mp4";
export type { Film, FilmOptions, FilmScene, Sound, Voices } from "./types";
export { linesOf } from "./voices";
