import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { nothingBefore, type Before } from "@/books/before";
import type { KitName } from "@/engine";
import { findForeignWords, findWrongNames, findWrongWords } from "./check-words";
import { startKit, type ColorKit, type PaperKit } from "./kits";

// The tool of the film agent. It finds mistakes in a film, like a place the kit cannot draw.
// In:  the film (JSON) from the agent.
// Out: a list of mistakes in plain words. An empty list means the film is good.

// Only the big shape. The kit itself knows which people, places and things exist.
const anyFilm = {
  title: z.string(),
  mood: z.string(),
  cast: z.record(z.string(), z.looseObject({})).optional(),
  forgot: z.array(z.string()).optional(),
  // The open questions of earlier days that today's story answers.
  answered: z.array(z.string()).optional(),
  // What we draw just for this film: { "sack of dry fruits": "peanuts" }. The second one is the sticker.
  draw: z.record(z.string(), z.string()).optional(),
  // "story" is the whole story so far. The film of the next day needs it.
  notes: z.looseObject({ story: z.string().optional() }).optional(),
};
const filmShapes = {
  color: z.looseObject({
    ...anyFilm,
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
export type ColorFilm = z.infer<typeof filmShapes.color>;
export type PaperFilm = z.infer<typeof filmShapes.paper>;
export type FilmJson = ColorFilm | PaperFilm;

// What makeFilm gives to the agent and to this tool. The model does not see it.
export type Try = { film: FilmJson; mistakes: string[] };
export const filmContext = z.object({
  story: z.custom<Story>(),
  kit: z.custom<KitName>(),
  before: z.custom<Before>(),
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
      const mistakes = findMistakes(
        film,
        requestContext.get("story"),
        requestContext.get("before"),
      );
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

/** What the person said, and the same in English. The English is empty if there is none. */
export type Story = { words: string; meaning: string };

export function findMistakes(film: FilmJson, story: Story, before = nothingBefore) {
  const { subtitles, names, others } = textsOf(film);
  return [
    ...findWrongWords(subtitles, story.words),
    ...findWrongNames(names, story.words),
    ...findForeignWords(others, story.words),
    ...findWrongAnswers(film, before),
    ...findLostDrawings(film, before),
    ...("scenes" in film ? checkPaper(film as PaperFilm, story) : checkColor(film as ColorFilm)),
  ];
}

/** The question must be the same as before, or it stays open forever. */
function findWrongAnswers({ answered = [] }: FilmJson, { questions }: Before) {
  const isOpen = (answer: string) =>
    questions.some((question) => question.trim().toLowerCase() === answer.trim().toLowerCase());
  const choice =
    questions.length > 0 ? `Copy one of these: ${questions.join(" | ")}` : "Leave it out";
  return answered
    .filter((answer) => !isOpen(answer))
    .map((answer) => `"answered": "${answer}" is not an open question. ${choice}`);
}

/** We have a drawing of it from an earlier day. Without "draw", the film would use a sticker. */
function findLostDrawings(film: FilmJson, { drawn }: Before) {
  const { B } = startKit<ColorKit>("color").kit;
  const isUsed = (name: string) => B.checkDraw({ ...film, draw: { [name]: name } }).length === 0;
  return drawn
    .filter((name) => !Object.hasOwn(film.draw ?? {}, name) && isUsed(name))
    .map((name) => `we drew "${name}" before. Put it in "draw" too, with exactly this name`);
}

// ---- Every text that people can read in the film ----

type Texts = { subtitles: string[]; names: string[]; others: string[] };

const textsOf = (film: FilmJson) =>
  "scenes" in film ? textsOfPaper(film as PaperFilm) : textsOfColor(film as ColorFilm);

const textsOfColor = ({ shots, title, forgot = [] }: ColorFilm): Texts => ({
  subtitles: shots.flatMap(({ says }) => says ?? []),
  names: [],
  others: [title, ...forgot],
});

function textsOfPaper({ scenes, title, cast = {}, forgot = [] }: PaperFilm): Texts {
  return {
    // The big words are the subtitle of their scene.
    subtitles: scenes.flatMap(({ show, says, lines }) =>
      show === "words" ? (lines ?? []).join(" ") : (says ?? []),
    ),
    names: Object.values(cast).flatMap(({ name }) => (typeof name === "string" ? name : [])),
    others: [
      title,
      ...forgot,
      ...scenes.flatMap(({ label, size }) => [label ?? [], size ?? []].flat()),
    ],
  };
}

// The drawings are not made yet, and one can fail. So the film must also be right with only stickers.

function checkColor(film: ColorFilm) {
  const { kit, pictures } = startKit<ColorKit>("color");
  // The kit cannot draw everything itself. If there is a picture for it, it is not a mistake.
  const stickers = kit.B.withStickers(film);
  for (const name of kit.B.missing(stickers)) {
    const match = kit.B.picName(pictures, name);
    if (match) kit.B.addPic(name, pictures[match]);
  }
  return [...kit.B.checkDraw(film), ...findFullHands(film), ...kit.B.check(stickers).fix];
}

/** In "two together", the thing goes from hand to hand. Whatever else they hold is not shown. */
function findFullHands({ shots }: ColorFilm) {
  return shots.flatMap(({ shot, thing, people }, i) => {
    const isPassing = /^two[\s_-]together$/i.test(shot) && thing;
    const isHolding = Array.isArray(people) && people.some((person) => person?.holds);
    if (!isPassing || !isHolding) return [];
    return `shot ${i + 1}: in "two together" they pass the "thing" to each other, so nobody can hold something else. Leave one out, or use "far"`;
  });
}

function checkPaper(film: PaperFilm, { words, meaning }: Story) {
  const { kit, pictures } = startKit<PaperKit>("paper");
  kit.B.PICTURES = pictures;
  // Our map has English names, so we look for them in both.
  const mistakes = kit.findMistakes(kit.B.withStickers(film), `${words}\n${meaning}`);
  return [...kit.B.checkDraw(film), ...mistakes];
}
