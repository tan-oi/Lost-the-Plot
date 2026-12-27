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

/** Gives the shapes, or nothing if every try was bad. */
export async function drawThing(name: string, line: string) {
  const { kit } = startKit<ColorKit>("color"); // Both kits check a drawing in the same way.
  let shapes = "";
  let tries = 0;

  const checkDrawing = createTool({
    id: "check-drawing",
    description: "Checks your drawing and lists what to fix. Always send all the shapes.",
    inputSchema: z.object({ svg: z.string() }),
    execute: async ({ svg }) => {
      const { fix, pic } = kit.B.checkDrawing(svg);
      tries++;
      shapes = pic?.b ?? "";
      return { fix };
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
  await artist.generate("Draw it. Hand in the shapes by calling checkDrawing.", {
    maxSteps: mostTries,
    toolChoice: "required",
    modelSettings: { maxOutputTokens: longestAnswer, maxRetries: 0 },
    providerOptions: { sarvam: { reasoningEffort: "high" } },
    abortSignal: AbortSignal.timeout(longestWork),
    stopWhen: () => shapes !== "" || tries >= mostTries,
  });
  return shapes;
}

const writeRules = (name: string, line: string) =>
  readFileSync(join(process.cwd(), "mastra/drawing.md"), "utf8")
    .replace("{{thing}}", () => name)
    .replace("{{line}}", () => line);
