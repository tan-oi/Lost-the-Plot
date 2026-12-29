import { z } from "zod";
import { drawThing } from "@/mastra/draw-thing";

// In:  { "name": "sack of dry fruits", "line": "the words it appears next to" }
// Out: { "shapes": "<path .../>..." }, or { "problem": "what went wrong" }
// Status 429 means: Sarvam is busy, ask again later.

// One drawing gets 120 seconds. The rest is for the way there and back.
export const maxDuration = 130;

const thingShape = z.object({
  name: z.string().trim().min(1).max(100),
  line: z.string().max(1000),
});

export async function POST(request: Request) {
  const thing = thingShape.safeParse(await request.json().catch(() => null));
  if (!thing.success) {
    return Response.json({ problem: "We can't read what to draw." }, { status: 400 });
  }

  try {
    const shapes = await drawThing(thing.data.name, thing.data.line);
    if (shapes) return Response.json({ shapes });
    console.warn(`Drawing "${thing.data.name}": no try was good enough.`);
    return Response.json({ problem: "No try was good enough." }, { status: 502 });
  } catch (error) {
    console.error(`Drawing "${thing.data.name}":`, error);
    if (isBusy(error)) return Response.json({ problem: "Sarvam is busy." }, { status: 429 });
    return Response.json({ problem: "The drawing did not work." }, { status: 502 });
  }
}

const isBusy = (error: unknown) =>
  error instanceof Error &&
  "statusCode" in error &&
  (error.statusCode === 429 || error.statusCode === 503);
