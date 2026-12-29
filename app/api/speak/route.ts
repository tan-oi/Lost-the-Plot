import { z } from "zod";
import { speak } from "@/voice/speak";

// In:  { "lines": ["the words of scene 1", "the words of scene 2"] }
// Out: { "voices": [an MP3 as base64 text, or null] }, or { "problem": "what went wrong" }

export const maxDuration = 60;

const longestStory = 5000; // a little more than the longest text for a film

const linesShape = z
  .array(z.string().max(1000))
  .min(1)
  .max(60)
  .refine((lines) => lines.join("").length <= longestStory);

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const lines = linesShape.safeParse(body?.lines);
  if (!lines.success) {
    return Response.json({ problem: "We can't read these lines." }, { status: 400 });
  }

  try {
    return Response.json({ voices: await speak(lines.data) });
  } catch (error) {
    console.error("Voice:", error);
    return Response.json({ problem: "The voice did not work." }, { status: 502 });
  }
}
