import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { translate } from "@/voice/translate";
import { filmContext } from "./check-film";

// A tool of the film agent. The short story so far leaves out small things.
// Here the agent can read everything the person said on one of the days before.

export const lookBack = createTool({
  id: "look-back",
  description: "Gives everything they said on one of the days before. Day 1 is the first day.",
  inputSchema: z.object({ day: z.number().int().min(1) }),
  requestContextSchema: filmContext,
  execute: async ({ day }, { requestContext }) => {
    const { days } = requestContext.get("before");
    const words = days[day - 1];
    if (!words) return { problem: `There are only the days 1 to ${days.length}.` };
    return { day, said: await inEnglish(words) };
  },
});

const inEnglish = (words: string) =>
  translate(words).catch((error) => {
    console.warn("Look back, not translated:", error);
    return words;
  });
