import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import type { KitName } from "@/engine";
import { filmContext } from "./check-film";
import { startKit, type ColorKit, type PaperKit, type Pictures } from "./kits";

// A tool of the film agent. It tells which things we can draw, before the agent writes the film.
// In:  ["shark", "fishing rod"]
// Out: { "shark": "yes", "fishing rod": "no, but we have: fishing-pole, fish" }

const mostIdeas = 5;

export const findPictures = createTool({
  id: "find-pictures",
  description:
    "Tells for every thing or animal if we can draw it, and what we have instead. Ask for all of them at once.",
  inputSchema: z.object({ names: z.array(z.string()).min(1).max(40) }),
  requestContextSchema: filmContext,
  execute: async ({ names }, { requestContext }) => lookUp(requestContext.get("kit"), names),
});

export function lookUp(kitName: KitName, names: string[]) {
  const { canDraw, pictures } = searchers[kitName]();
  return Object.fromEntries(
    names.map((name) => [name, canDraw(name) ? "yes" : answerNo(ideasFor(name, pictures))]),
  );
}

const answerNo = (ideas: string[]) =>
  ideas.length > 0 ? `no, but we have: ${ideas.join(", ")}` : "no, and nothing is close to it";

/** Pictures with a word that starts the same: "fishing rod" finds "fish" and "fishing-pole". */
function ideasFor(name: string, pictures: Pictures) {
  const starts = name
    .toLowerCase()
    .split(/[\s_-]+/)
    .filter((word) => word.length > 2)
    .map((word) => word.slice(0, 4));
  return Object.keys(pictures)
    .filter((picture) =>
      picture.split("-").some((word) => starts.some((start) => word.startsWith(start))),
    )
    .slice(0, mostIdeas);
}

// We ask the kits themselves, with a tiny film that shows only this one thing.
const searchers = {
  color() {
    const { kit, pictures } = startKit<ColorKit>("color");
    const canDraw = (name: string) =>
      kit.B.missing({ shots: [{ shot: "far", thing: name }] }).length === 0 ||
      kit.B.picName(pictures, name) !== null;
    return { canDraw, pictures };
  },
  paper() {
    const { kit, pictures } = startKit<PaperKit>("paper");
    kit.B.PICTURES = pictures;
    const canDraw = (name: string) => {
      const film = { title: "", mood: "", scenes: [{ show: "thing", thing: name }] };
      return !kit.findMistakes(film, "").some((mistake) => mistake.includes("no picture of"));
    };
    return { canDraw, pictures };
  },
};
