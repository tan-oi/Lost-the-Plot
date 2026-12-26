import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import type { KitName } from "@/engine";

// The tool of the film agent. It finds mistakes in a film, like a place the kit cannot draw.
// In:  the film (JSON) from the agent.
// Out: a list of mistakes in plain words. An empty list means the film is good.

// Only the big shape. The kit itself knows which people, places and things exist.
const anyFilm = {
  title: z.string(),
  mood: z.string(),
  cast: z.record(z.string(), z.looseObject({})).optional(),
  forgot: z.array(z.string()).optional(),
};
const filmShapes = {
  color: z.looseObject({
    ...anyFilm,
    notes: z.looseObject({}).optional(),
    shots: z.array(z.looseObject({ shot: z.string(), says: z.string().optional() })).min(1),
  }),
  paper: z.looseObject({
    ...anyFilm,
    scenes: z
      .array(
        z.looseObject({
          show: z.string(),
          says: z.string().optional(),
          lines: z.array(z.string()).optional(),
          label: z.string().optional(),
          size: z.string().optional(),
        }),
      )
      .min(1),
  }),
};
type ColorFilm = z.infer<typeof filmShapes.color>;
type PaperFilm = z.infer<typeof filmShapes.paper>;
export type FilmJson = ColorFilm | PaperFilm;

// What makeFilm gives to the agent and to this tool. The model does not see it.
export type Try = { film: FilmJson; mistakes: string[] };
export const filmContext = z.object({
  story: z.string(),
  kit: z.custom<KitName>(),
  // Runs for every film the agent tries, so makeFilm can take the best one at the end.
  onTry: z.custom<(film: Try) => void>(),
});

// The same tool for every kit. Only the shape of the film is different.
const makeCheckFilm = (kit: KitName) =>
  createTool({
    id: "check-film",
    description: "Checks your film and lists its mistakes. Always send the whole film.",
    inputSchema: z.object({ film: filmShapes[kit] }),
    requestContextSchema: filmContext,
    execute: async ({ film }, { requestContext }) => {
      const mistakes = findMistakes(kit, film, requestContext.get("story"));
      requestContext.get("onTry")({ film, mistakes });
      return mistakes.length > 0 ? { mistakes } : { mistakes, message: "The film is good." };
    },
  });
export const checkFilm = { color: makeCheckFilm("color"), paper: makeCheckFilm("paper") };

/** The agent sometimes writes its film as normal text. This reads it from there. */
export function readFilm(kit: KitName, text: string): FilmJson | null {
  try {
    const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    return filmShapes[kit].parse(json);
  } catch {
    return null;
  }
}

export function findMistakes(kit: KitName, film: FilmJson, story: string) {
  const mistakes =
    "scenes" in film ? checkPaper(film as PaperFilm, story) : checkColor(film as ColorFilm, story);
  const newWords = findNewWords(film, story);
  if (newWords.length > 0) {
    const places = kit === "paper" ? '"says", "lines", "label" and "size"' : '"says"';
    mistakes.push(`They never said: ${newWords.join(", ")}. Use only their own words in ${places}`);
  }
  return mistakes;
}

// ---- The words on the screen must be the person's own ----

const wordsIn = (text: string) => text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
// Small words are fine, and so is another form of the same word (write, writes).
const isSameWord = (a: string, b: string) =>
  a === b || (a.length > 3 && b.length > 3 && a.slice(0, 4) === b.slice(0, 4));

function textsOnScreen(film: FilmJson): (string | undefined)[] {
  if ("scenes" in film) {
    const { scenes } = film as PaperFilm;
    return scenes.flatMap((scene) => [scene.says, scene.label, scene.size, ...(scene.lines ?? [])]);
  }
  return (film as ColorFilm).shots.map((shot) => shot.says);
}

function findNewWords(film: FilmJson, story: string) {
  const said = wordsIn(story);
  const shown = new Set(textsOnScreen(film).flatMap((text) => wordsIn(text ?? "")));
  const newWords = [...shown].filter(
    (word) => word.length > 3 && !said.some((other) => isSameWord(word, other)),
  );
  // One or two are only tidying up. More means that it made something up.
  return newWords.length > 2 ? newWords : [];
}

// ---- The kits, on the server. They only check here, the browser does the drawing. ----

type Pictures = Record<string, unknown>;
type ColorKit = {
  B: {
    missing(film: ColorFilm): string[];
    picName(pictures: Pictures, name: string): string | null;
    addPic(name: string, picture: unknown): void;
    check(film: ColorFilm, options: { story: string }): { fix: string[] };
  };
};
type PaperKit = {
  B: { PICTURES: Pictures };
  findMistakes(film: PaperFilm, story: string): string[];
};

function checkColor(film: ColorFilm, story: string) {
  const { kit, pictures } = startKit<ColorKit>("color");
  // The kit cannot draw everything itself. If there is a picture for it, it is not a mistake.
  for (const name of kit.B.missing(film)) {
    const match = kit.B.picName(pictures, name);
    if (match) kit.B.addPic(name, pictures[match]);
  }
  return kit.B.check(film, { story }).fix;
}

function checkPaper(film: PaperFilm, story: string) {
  const { kit, pictures } = startKit<PaperKit>("paper");
  kit.B.PICTURES = pictures;
  return kit.findMistakes(film, story);
}

const loaded = new Map<KitName, { open: () => unknown; pictures: Pictures }>();

function startKit<Kit>(name: KitName) {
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
