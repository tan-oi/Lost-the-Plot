import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Agent } from "@mastra/core/agent";
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { startKit, type ColorKit } from "./kits";

// Runs on the server. Draws one thing for a film, like "sack of dry fruits". The rules are in drawing.md.
// The model only writes shapes. The kit builds them again from a short list of shapes and colours,
// so no code from the model can get into a film.

const mostTries = 3;
const longestWork = 120_000; // milliseconds
const longestAnswer = 60_000; // tokens. Most of it is thinking.

/** Gives the shapes, or nothing if every try was bad. The log says why a try was bad. */
export async function drawThing(name: string, line: string) {
  const { kit } = startKit<ColorKit>("color"); // Both kits check a drawing in the same way.
  let best = "";
  let tries = 0;

  /** Remembers the best drawing that we can use. */
  function check(svg: string) {
    const { fix, pic } = kit.B.checkDrawing(svg);
    if (pic && pic.b.length > best.length) best = pic.b;
    if (!pic) console.warn(`Drawing "${name}", this try was not good enough:`, fix);
    return fix;
  }

  const checkDrawing = createTool({
    id: "check-drawing",
    description: "Checks your drawing and lists what to fix. Always send all the shapes.",
    inputSchema: z.object({ svg: z.string() }),
    execute: async ({ svg }) => {
      tries++;
      return { fix: check(svg) };
    },
  });

  const artist = new Agent({
    id: "artist",
    name: "Artist",
    model: "sarvam/deepseekv4.1-flash-1214",
    instructions: writeRules(name, line),
    tools: { checkDrawing },
    // When Sarvam is busy, Mastra would ask again by itself. The browser does that better,
    // because it knows about the other drawings.
    errorProcessorDefaults: false,
  });
  const timeLimit = AbortSignal.timeout(longestWork);
  const work = artist.generate("Draw it. Hand in the shapes by calling checkDrawing.", {
    maxSteps: mostTries,
    toolChoice: "required",
    modelSettings: { maxOutputTokens: longestAnswer, maxRetries: 0 },
    providerOptions: { sarvam: { reasoningEffort: "low" } },
    abortSignal: timeLimit,
    stopWhen: () => best !== "" || tries >= mostTries,
  });

  try {
    const { text } = await work;
    // It wrote the shapes as text and did not use the tool. Take them from there.
    if (!best && text) check(text);
    if (!best && timeLimit.aborted) console.warn(`Drawing "${name}": the time ran out.`);
  } catch (error) {
    // The time ran out, or a later try broke. An earlier drawing is still good.
    if (!best) throw error;
    console.warn(`Drawing "${name}", stopped early:`, error);
  }
  return best;
}

const writeRules = (name: string, line: string) =>
  readFileSync(join(process.cwd(), "mastra/drawing.md"), "utf8")
    .replace("{{thing}}", () => name)
    .replace("{{line}}", () => line);
