import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Agent } from "@mastra/core/agent";
import { RequestContext } from "@mastra/core/request-context";
import type { z } from "zod";
import { nothingBefore, type Before } from "@/books/before";
import type { KitName } from "@/engine";
import { keepLooks, writeBefore } from "./before";
import { checkFilm, filmContext, findMistakes, readFilm, type Story, type Try } from "./check-film";
import { findPictures } from "./find-pictures";
import { lookBack } from "./look-back";

// Runs on the server. Turns a story into a film (the JSON that the engine draws).
// Every kit has its own rules (kits/<kit>/prompt.md) and its own menu (OPTIONS.md).

const mostTries = 3;
// How many times it can look something up. After that, it has to make the film.
const mostLooks = 3;
// Thinking counts as output, and this model thinks a lot. So it needs much more room than the film itself.
const thinking = { sarvam: { reasoningEffort: "high" } };
const longestWork = 240_000; // milliseconds. Vercel stops us after 300 seconds.
const longestAnswer = 60_000; // tokens. Our longest sample film is roughly 2000.

// 1. The agent: its model, its rules and its tools. It decides itself when to look something up.
export const filmAgent = new Agent({
  id: "film",
  name: "Film",
  model: "sarvam/deepseekv4.1-flash-1214",
  requestContextSchema: filmContext,
  instructions: ({ requestContext }) =>
    writeInstructions(
      requestContext.get("kit"),
      requestContext.get("story"),
      requestContext.get("before"),
    ),
  tools: ({ requestContext }) => ({
    findPictures,
    ...(requestContext.get("before").days.length > 0 && { lookBack }),
    checkFilm: checkFilm[requestContext.get("kit")],
  }),
});

// prompt.md has the rules, with empty places. OPTIONS.md is the menu of what we can draw.
function writeInstructions(kit: KitName, { words, meaning }: Story, before: Before) {
  const rules = readFileSync(join(process.cwd(), `kits/${kit}/prompt.md`), "utf8");
  const options = readFileSync(join(process.cwd(), `kits/${kit}/OPTIONS.md`), "utf8");
  return rules
    .replace("{{OPTIONS}}", () => options)
    .replace("{{BEFORE}}", () => writeBefore(before))
    .replace("{{STORY}}", () => words)
    .replace("{{MEANING}}", () => meaning || "there is none, STORY is all you have");
}

// 2. Use it: story, kit and the days before in, film out.
export async function makeFilm(story: Story, kit: KitName, before = nothingBefore) {
  const tries: Try[] = [];
  const requestContext: FilmContext = new RequestContext();
  requestContext.set("story", story);
  requestContext.set("kit", kit);
  requestContext.set("before", before);
  requestContext.set("onTry", (film) => tries.push(film));

  const text = await askAgent(requestContext, tries).catch((error) => {
    // A later try can break, or the time ran out. An earlier film is still good.
    if (tries.length === 0) throw error;
    console.warn("Film agent, stopped early:", error);
    return "";
  });

  // It wrote the film as text and did not use the tool. Take it from there.
  const written = readFilm(kit, text);
  if (written) tries.push({ film: written, mistakes: findMistakes(written, story, before) });

  // Take the film with the fewest mistakes. A small one is fine, the kit then draws the closest thing.
  const best = tries.sort((a, b) => a.mistakes.length - b.mistakes.length)[0];
  if (!best) throw new Error(`The agent made no film. It said: ${text.slice(0, 300)}`);
  if (best.mistakes.length > 0) console.warn("Film agent, still wrong:", best.mistakes);
  return keepLooks(best.film, before.people);
}

type FilmContext = RequestContext<z.infer<typeof filmContext>>;

async function askAgent(requestContext: FilmContext, tries: Try[]) {
  const answer = await filmAgent.generate("Make the film.", {
    requestContext,
    maxSteps: mostLooks + mostTries,
    toolChoice: "required",
    modelSettings: { maxOutputTokens: longestAnswer },
    providerOptions: thinking,
    abortSignal: AbortSignal.timeout(longestWork),
    prepareStep: ({ stepNumber }) =>
      stepNumber >= mostLooks ? { activeTools: ["checkFilm"] } : undefined,
    // The last film has no mistakes, or it had enough tries.
    stopWhen: () => tries.at(-1)?.mistakes.length === 0 || tries.length >= mostTries,
  });
  return answer.text;
}
